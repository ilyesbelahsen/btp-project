import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from '../interfaces/jwt-payload.interface';
import { USER_ROLES, UserRole } from '../decorators/roles.decorator';

type RequestWithCookies = Express.Request & {
  cookies?: Record<string, string | undefined>;
};

const cookieExtractor = (request: RequestWithCookies): string | null =>
  request.cookies?.btp_access_token ?? null;

const isUserRole = (role: string): role is UserRole =>
  USER_ROLES.some((userRole) => userRole === role);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isJwtPayload = (payload: unknown): payload is JwtPayload => {
  if (typeof payload !== 'object' || payload === null) return false;

  const claims = payload as Record<string, unknown>;
  return (
    isNonEmptyString(claims.sub) &&
    isNonEmptyString(claims.email) &&
    typeof claims.role === 'string' &&
    isUserRole(claims.role) &&
    isNonEmptyString(claims.companyId)
  );
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  validate(payload: unknown) {
    if (!isJwtPayload(payload)) {
      throw new UnauthorizedException('Jeton invalide');
    }

    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      companyId: payload.companyId,
    };
  }
}
