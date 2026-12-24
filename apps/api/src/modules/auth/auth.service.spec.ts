import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import type { UsersService } from '../users/users.service';
import type { RedisService } from '../redis/redis.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  it('reads expiry from locally issued tokens without verifying them again', async () => {
    const passwordHash = await bcrypt.hash('correct-password', 1);
    const usersService = {
      findByEmail: jest.fn().mockResolvedValue({
        id: 'user-1',
        email: 'patron@example.com',
        password: passwordHash,
        isActive: true,
        firstName: 'Patron',
        lastName: 'Example',
        role: 'PATRON',
        companyId: 'company-1',
      }),
    };
    const jwtService = {
      sign: jest
        .fn()
        .mockReturnValueOnce('access-token')
        .mockReturnValueOnce('refresh-token'),
      decode: jest
        .fn()
        .mockReturnValueOnce({ exp: 1_900_000_000 })
        .mockReturnValueOnce({ exp: 2_000_000_000 }),
      verify: jest.fn(),
    };
    const config = {
      getOrThrow: jest.fn().mockReturnValue('refresh-secret'),
      get: jest.fn((_key: string, fallback: string) => fallback),
    };
    const service = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
      config as unknown as ConfigService,
      {} as RedisService,
    );

    await expect(
      service.login({
        email: 'patron@example.com',
        password: 'correct-password',
      }),
    ).resolves.toMatchObject({
      accessTokenExpiresAt: 1_900_000_000,
      refreshTokenExpiresAt: 2_000_000_000,
    });

    expect(jwtService.decode).toHaveBeenNthCalledWith(1, 'access-token');
    expect(jwtService.decode).toHaveBeenNthCalledWith(2, 'refresh-token');
    expect(jwtService.verify).not.toHaveBeenCalled();
  });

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

    await expect(
      service.refresh({ refreshToken: 'refresh-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(redisService.setIfAbsent).not.toHaveBeenCalled();
  });

  it('rejects malformed signed refresh-token claims', async () => {
    const usersService = { findById: jest.fn() };
    const jwtService = {
      verify: jest.fn().mockReturnValue({ sub: 'user-1', exp: 'not-a-number' }),
    };
    const config = {
      getOrThrow: jest.fn().mockReturnValue('refresh-secret'),
    };
    const service = new AuthService(
      usersService as unknown as UsersService,
      jwtService as unknown as JwtService,
      config as unknown as ConfigService,
      {} as RedisService,
    );

    await expect(
      service.refresh({ refreshToken: 'refresh-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(usersService.findById).not.toHaveBeenCalled();
  });

  it('does not blacklist an unverifiable token during logout', async () => {
    const verificationError = new Error('invalid signature');
    verificationError.name = 'JsonWebTokenError';
    const jwtService = {
      verify: jest.fn().mockImplementation(() => {
        throw verificationError;
      }),
    };
    const config = {
      getOrThrow: jest.fn().mockReturnValue('refresh-secret'),
    };
    const redisService = { set: jest.fn() };
    const service = new AuthService(
      {} as UsersService,
      jwtService as unknown as JwtService,
      config as unknown as ConfigService,
      redisService as unknown as RedisService,
    );

    await expect(
      service.logout({ refreshToken: 'forged-token' }),
    ).resolves.toBeUndefined();
    expect(jwtService.verify).toHaveBeenCalledWith('forged-token', {
      secret: 'refresh-secret',
    });
    expect(redisService.set).not.toHaveBeenCalled();
  });

  it('blacklists a valid refresh token using its verified expiry', async () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 600;
    const jwtService = {
      verify: jest.fn().mockReturnValue({ sub: 'user-1', exp: expiresAt }),
    };
    const config = {
      getOrThrow: jest.fn().mockReturnValue('refresh-secret'),
    };
    const redisService = { set: jest.fn() };
    const service = new AuthService(
      {} as UsersService,
      jwtService as unknown as JwtService,
      config as unknown as ConfigService,
      redisService as unknown as RedisService,
    );

    await service.logout({ refreshToken: 'valid-refresh-token' });

    expect(redisService.set).toHaveBeenCalledWith(
      expect.stringMatching(/^blacklist:[a-f0-9]{64}$/),
      '1',
      expect.any(Number),
    );
  });

  it('surfaces refresh-secret configuration errors instead of treating them as invalid tokens', async () => {
    const configurationError = new Error('JWT_REFRESH_SECRET is missing');
    const config = {
      getOrThrow: jest.fn(() => {
        throw configurationError;
      }),
    };
    const jwtService = { verify: jest.fn() };
    const service = new AuthService(
      {} as UsersService,
      jwtService as unknown as JwtService,
      config as unknown as ConfigService,
      {} as RedisService,
    );

    await expect(
      service.refresh({ refreshToken: 'refresh-token' }),
    ).rejects.toBe(configurationError);
    expect(jwtService.verify).not.toHaveBeenCalled();
  });
});
