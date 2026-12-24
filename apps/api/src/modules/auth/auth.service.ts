import { createHash, randomUUID } from 'crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RedisService } from '../redis/redis.service';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

type RefreshTokenPayload = {
  sub: string;
  exp: number;
};

const JWT_VERIFICATION_ERROR_NAMES = new Set([
  'JsonWebTokenError',
  'NotBeforeError',
  'TokenExpiredError',
]);

const isRefreshTokenPayload = (
  payload: unknown,
): payload is RefreshTokenPayload => {
  if (typeof payload !== 'object' || payload === null) return false;

  const claims = payload as Record<string, unknown>;
  return (
    typeof claims.sub === 'string' &&
    claims.sub.trim().length > 0 &&
    typeof claims.exp === 'number' &&
    Number.isFinite(claims.exp)
  );
};

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly redisService: RedisService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    return this.generateTokens(user);
  }

  async refresh(dto: RefreshTokenDto) {
    const payload = this.verifyRefreshToken(dto.refreshToken);
    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Refresh token invalide ou expiré');
    }

    const user = await this.usersService.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    const ttl = payload.exp - Math.floor(Date.now() / 1000);
    const wasRevoked = await this.redisService.setIfAbsent(
      this.blacklistKey(dto.refreshToken),
      '1',
      ttl,
    );
    if (!wasRevoked) {
      throw new UnauthorizedException('Refresh token révoqué');
    }

    return this.generateTokens(user);
  }

  async logout(dto: LogoutDto): Promise<void> {
    let payload: RefreshTokenPayload;
    try {
      payload = this.verifyRefreshToken(dto.refreshToken);
    } catch (error) {
      if (error instanceof UnauthorizedException) return;
      throw error;
    }

    const ttl = payload.exp - Math.floor(Date.now() / 1000);
    if (ttl <= 0) return; // Déjà expiré

    await this.redisService.set(this.blacklistKey(dto.refreshToken), '1', ttl);
  }

  private verifyRefreshToken(token: string): RefreshTokenPayload {
    const secret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');
    let payload: unknown;
    try {
      payload = this.jwtService.verify<Record<string, unknown>>(token, {
        secret,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        JWT_VERIFICATION_ERROR_NAMES.has(error.name)
      ) {
        throw new UnauthorizedException('Refresh token invalide ou expiré');
      }
      throw error;
    }

    if (!isRefreshTokenPayload(payload)) {
      throw new UnauthorizedException('Refresh token invalide ou expiré');
    }
    return payload;
  }

  private generateTokens(user: User) {
    const accessPayload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    };

    const accessToken = this.jwtService.sign(accessPayload);

    const refreshToken = this.jwtService.sign(
      { sub: user.id, jti: randomUUID() },
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '30d'),
      },
    );

    const accessTokenExpiresAt = this.getTokenExpiration(
      accessToken,
      'Access token expiration is missing',
    );
    const refreshTokenExpiresAt = this.getTokenExpiration(
      refreshToken,
      'Refresh token expiration is missing',
    );

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        companyId: user.companyId,
      },
    };
  }

  private getTokenExpiration(token: string, errorMessage: string): number {
    const payload = this.jwtService.decode<{ exp?: unknown }>(token);
    if (
      typeof payload !== 'object' ||
      payload === null ||
      typeof payload.exp !== 'number'
    ) {
      throw new Error(errorMessage);
    }
    return payload.exp;
  }

  private blacklistKey(token: string): string {
    const hash = createHash('sha256').update(token).digest('hex');
    return `blacklist:${hash}`;
  }
}
