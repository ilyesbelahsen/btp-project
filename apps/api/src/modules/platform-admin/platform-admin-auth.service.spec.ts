import { BadRequestException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { PlatformAdminAuthService } from './platform-admin-auth.service';

describe('PlatformAdminAuthService', () => {
  const transaction = {
    userInvitation: {
      updateMany: jest.fn(),
    },
    user: {
      update: jest.fn(),
    },
  };
  const prisma = {
    userInvitation: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  };
  const service = new PlatformAdminAuthService(
    prisma as unknown as PrismaService,
    {} as JwtService,
    {} as ConfigService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation(
      (operation: (client: typeof transaction) => Promise<unknown>) =>
        operation(transaction),
    );
  });

  it('rejects an expired or already-used invite before claiming an account', async () => {
    prisma.userInvitation.findUnique.mockResolvedValue({
      id: 'invite-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() - 1000),
      acceptedAt: null,
    });

    await expect(
      service.acceptInvitation('one-time-token', 'strong-password-123'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('activates the invited user only after atomically claiming the invitation', async () => {
    prisma.userInvitation.findUnique.mockResolvedValue({
      id: 'invite-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 60_000),
      acceptedAt: null,
    });
    transaction.userInvitation.updateMany.mockResolvedValue({ count: 1 });
    transaction.user.update.mockResolvedValue({ id: 'user-1', isActive: true });

    await expect(
      service.acceptInvitation('one-time-token', 'strong-password-123'),
    ).resolves.toEqual({ accepted: true });

    expect(transaction.userInvitation.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: 'invite-1',
          acceptedAt: null,
        }),
      }),
    );
    const userUpdate = transaction.user.update.mock.calls[0]?.[0];
    expect(userUpdate?.where).toEqual({ id: 'user-1', isActive: false });
    expect(userUpdate?.data.isActive).toBe(true);
    expect(userUpdate?.data.password).not.toBe('strong-password-123');
  });

  it('does not activate a second time when another request claims the invite first', async () => {
    prisma.userInvitation.findUnique.mockResolvedValue({
      id: 'invite-1',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 60_000),
      acceptedAt: null,
    });
    transaction.userInvitation.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      service.acceptInvitation('one-time-token', 'strong-password-123'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(transaction.user.update).not.toHaveBeenCalled();
  });
});
