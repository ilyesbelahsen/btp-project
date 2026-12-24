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

  validate(payload: JwtPayload) {
    if (!isUserRole(payload.role)) {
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
