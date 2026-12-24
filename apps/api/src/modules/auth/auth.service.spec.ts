import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { UsersService } from '../users/users.service';
import type { RedisService } from '../redis/redis.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  it('does not allow an invited account to log in before activation', async () => {
    const usersService = {
      findByEmail: jest.fn().mockResolvedValue({
        id: 'user-1',
        email: 'patron@example.com',
        isActive: false,
        password: 'unused-hash',
      }),
    };
    const service = new AuthService(
      usersService as unknown as UsersService,
      {} as JwtService,
      {} as ConfigService,
      {} as RedisService,
    );

    await expect(
      service.login({ email: 'patron@example.com', password: 'any-password' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('does not allow an inactive account to renew its session', async () => {
    const usersService = {
      findById: jest.fn().mockResolvedValue({
        id: 'user-1',
        isActive: false,
      }),
    };
    const jwtService = {
      verify: jest.fn().mockReturnValue({ sub: 'user-1', exp: 1_900_000_000 }),
    };
    const config = {
      getOrThrow: jest.fn().mockReturnValue('refresh-secret'),
    };
    const redisService = {
      setIfAbsent: jest.fn(),
    };
    const service = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
      config as unknown as ConfigService,
      redisService as unknown as RedisService,
    );

    await expect(service.refresh({ refreshToken: 'refresh-token' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(redisService.setIfAbsent).not.toHaveBeenCalled();
  });
});
