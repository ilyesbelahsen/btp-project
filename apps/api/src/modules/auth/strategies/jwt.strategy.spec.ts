import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  const strategy = new JwtStrategy({
    getOrThrow: () => 'test-secret',
  } as ConfigService);

  it('returns a typed identity for a recognized role', () => {
    const payload: JwtPayload = {
      sub: 'user-1',
      email: 'worker@example.com',
      role: 'OUVRIER',
      companyId: 'company-1',
    };

    expect(strategy.validate(payload)).toEqual({
      id: 'user-1',
      email: 'worker@example.com',
      role: 'OUVRIER',
      companyId: 'company-1',
    });
  });

  it('rejects a token containing an unknown role', () => {
    const payload: JwtPayload = {
      sub: 'user-1',
      email: 'worker@example.com',
      role: 'SUPER_ADMIN',
      companyId: 'company-1',
    };

    expect(() => strategy.validate(payload)).toThrow(UnauthorizedException);
  });

  it('rejects malformed claims before exposing an authenticated identity', () => {
    const malformedPayloads: unknown[] = [
      null,
      {},
      {
        sub: 'user-1',
        email: 'worker@example.com',
        role: 'OUVRIER',
        companyId: ' ',
      },
      {
        sub: ' ',
        email: 'worker@example.com',
        role: 'OUVRIER',
        companyId: 'company-1',
      },
    ];

    for (const payload of malformedPayloads) {
      expect(() => strategy.validate(payload)).toThrow(UnauthorizedException);
    }
  });
});
