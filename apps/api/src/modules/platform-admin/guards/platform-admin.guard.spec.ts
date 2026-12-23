import {
  ForbiddenException,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { PlatformAdminGuard } from './platform-admin.guard';

describe('PlatformAdminGuard', () => {
  const jwtService = {
    verifyAsync: jest.fn(),
  };
  const configService = {
    get: jest.fn().mockReturnValue('http://localhost:3002'),
    getOrThrow: jest.fn().mockReturnValue('separate-platform-secret'),
  };
  const prisma = {
    platformAdmin: {
      findUnique: jest.fn(),
    },
  };
  const guard = new PlatformAdminGuard(
    jwtService as unknown as JwtService,
    configService as unknown as ConfigService,
    prisma as unknown as PrismaService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    configService.get.mockReturnValue('http://localhost:3002');
  });

  it('rejects tenant bearer tokens when no platform session cookie exists', async () => {
    const context = createContext({
      method: 'GET',
      headers: { origin: 'http://localhost:3002', authorization: 'Bearer tenant-token' },
      cookies: {},
    });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('requires the back-office request marker for state-changing requests', async () => {
    const context = createContext({
      method: 'POST',
      headers: { origin: 'http://localhost:3002' },
      cookies: { btp_platform_admin_token: 'platform-token' },
    });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  it('accepts the loopback IP origin used by the local back-office dev server', async () => {
    const context = createContext({
      method: 'GET',
      headers: { origin: 'http://127.0.0.1:3002' },
      cookies: {},
    });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(jwtService.verifyAsync).not.toHaveBeenCalled();
  });

  function createContext(request: object): ExecutionContext {
    return {
      switchToHttp: () => ({ getRequest: () => request }),
    } as ExecutionContext;
  }
});
