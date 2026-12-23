import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import type { PlatformAdminLoginDto } from './dto/platform-admin-login.dto';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const PASSWORD_SALT_ROUNDS = 12;

@Injectable()
export class PlatformAdminAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(dto: PlatformAdminLoginDto) {
    const email = dto.email.trim().toLowerCase();
    const admin = await this.prisma.platformAdmin.findUnique({
      where: { email },
    });

    if (!admin?.isActive) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const now = new Date();
    if (admin.lockedUntil && admin.lockedUntil > now) {
      throw new UnauthorizedException(
        'Compte temporairement verrouillé. Réessayez dans quelques minutes.',
      );
    }

    const passwordMatches = await bcrypt.compare(dto.password, admin.password);
    if (!passwordMatches) {
      const nextFailedAttempts = admin.failedLoginAttempts + 1;
      await this.prisma.platformAdmin.update({
        where: { id: admin.id },
        data: {
          failedLoginAttempts: { increment: 1 },
          lockedUntil:
            nextFailedAttempts >= MAX_FAILED_ATTEMPTS
              ? new Date(now.getTime() + LOCK_DURATION_MS)
              : null,
        },
      });
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    await this.prisma.platformAdmin.update({
      where: { id: admin.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
      },
    });

    const token = await this.jwtService.signAsync(
      {
        sub: admin.id,
        email: admin.email,
        tokenType: 'platform_admin',
      },
      {
        secret: this.config.getOrThrow<string>('PLATFORM_ADMIN_JWT_SECRET'),
        expiresIn: '30m',
      },
    );

    return {
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
      },
    };
  }

  async acceptInvitation(token: string, password: string) {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('Le mot de passe fourni est invalide');
    }

    const tokenHash = this.hashToken(token);
    const now = new Date();
    const invitation = await this.prisma.userInvitation.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        acceptedAt: true,
      },
    });

    if (
      !invitation ||
      invitation.acceptedAt ||
      invitation.expiresAt <= now
    ) {
      throw new BadRequestException('Lien d’invitation invalide ou expiré');
    }

    const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
    return this.prisma.$transaction(async (transaction) => {
      const claimedInvitation = await transaction.userInvitation.updateMany({
        where: {
          id: invitation.id,
          acceptedAt: null,
          expiresAt: { gt: now },
        },
        data: { acceptedAt: now },
      });

      if (claimedInvitation.count !== 1) {
        throw new BadRequestException('Lien d’invitation invalide ou expiré');
      }

      await transaction.user.update({
        where: { id: invitation.userId, isActive: false },
        data: { password: passwordHash, isActive: true },
      });

      return { accepted: true };
    });
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
