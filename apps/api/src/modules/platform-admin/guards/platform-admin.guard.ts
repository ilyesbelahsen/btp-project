import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { isAllowedBackofficeOrigin } from '../../../common/backoffice-origin';
import { PrismaService } from '../../prisma/prisma.service';
import type { PlatformAdminIdentity } from '../decorators/current-platform-admin.decorator';

type PlatformAdminRequest = Request & {
  cookies?: Record<string, string | undefined>;
  platformAdmin?: PlatformAdminIdentity;
};

type PlatformAdminPayload = {
  sub: string;
  email: string;
  tokenType: 'platform_admin';
};

@Injectable()
export class PlatformAdminGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<PlatformAdminRequest>();
    this.assertBackofficeRequest(request);

    const token = request.cookies?.btp_platform_admin_token;
    if (!token) throw new UnauthorizedException('Session administrateur requise');

    let payload: PlatformAdminPayload;
    try {
      payload = await this.jwtService.verifyAsync<PlatformAdminPayload>(token, {
        secret: this.config.getOrThrow<string>('PLATFORM_ADMIN_JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Session administrateur invalide');
    }

    if (payload.tokenType !== 'platform_admin') {
      throw new UnauthorizedException('Session administrateur invalide');
    }

    const admin = await this.prisma.platformAdmin.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, firstName: true, lastName: true, isActive: true },
    });
    if (!admin?.isActive) {
      throw new UnauthorizedException('Compte administrateur désactivé');
    }

    request.platformAdmin = {
      id: admin.id,
      email: admin.email,
      firstName: admin.firstName,
      lastName: admin.lastName,
    };
    return true;
  }

  private assertBackofficeRequest(request: PlatformAdminRequest): void {
    const suppliedHeader = request.headers['x-btp-backoffice'];
    if (request.method !== 'GET' && suppliedHeader !== '1') {
      throw new ForbiddenException('Requête back-office invalide');
    }

    const origin = request.headers.origin;
    const configuredOrigins = this.config.get<string>('BACKOFFICE_ORIGIN');
    if (!isAllowedBackofficeOrigin(origin, configuredOrigins)) {
      throw new ForbiddenException('Origine back-office non autorisée');
    }
  }
}
