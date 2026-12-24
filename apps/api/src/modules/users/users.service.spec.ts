import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import type { PrismaService } from '../prisma/prisma.service';
import type { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const findFirst = jest.fn();
  const findUnique = jest.fn();
  const findMany = jest.fn();
  const update = jest.fn();
  const deleteUser = jest.fn();
  const service = new UsersService(
    {
      user: { findFirst, findUnique, findMany, update, delete: deleteUser },
    } as unknown as PrismaService,
    {} as unknown as SubscriptionPlanService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a worker with a unique random temporary password', async () => {
    let storedPasswordHash = '';
    let createdCompanyId = '';
    const create = jest.fn<
      Promise<{
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: null;
        role: string;
        tauxHoraire: number;
      }>,
      [{ data: { password: string; companyId: string } }]
    >(({ data }) => {
      storedPasswordHash = data.password;
      createdCompanyId = data.companyId;
      return Promise.resolve({
        id: 'worker-new',
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.fr',
        phone: null,
        role: 'OUVRIER',
        tauxHoraire: 18,
      });
    });
    const transaction = { user: { create } };
    const service = new UsersService(
      {
        user: { findUnique: jest.fn().mockResolvedValue(null) },
        $transaction: jest.fn(
          (callback: (client: typeof transaction) => Promise<unknown>) =>
            callback(transaction),
        ),
      } as unknown as PrismaService,
      {
        assertMembersFit: jest.fn().mockResolvedValue(undefined),
      } as unknown as SubscriptionPlanService,
    );

    const worker = await service.createOuvrier('company-1', {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean@example.fr',
      tauxHoraire: 18,
    });

    expect(worker.tempPassword).not.toBe('BTP@2026');
    await expect(
      bcrypt.compare(worker.tempPassword, storedPasswordHash),
    ).resolves.toBe(true);
    expect(createdCompanyId).toBe('company-1');
  });

  it('lists only the authenticated company accounts with safe access statuses', async () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const invitationExpiry = new Date(Date.now() + 60_000);
    findMany.mockResolvedValue([
      {
        id: 'patron-1',
        firstName: 'Anne',
        lastName: 'Martin',
        email: 'anne@example.fr',
        role: 'PATRON',
        isActive: true,
        createdAt,
        invitation: null,
      },
      {
        id: 'accountant-1',
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.fr',
        role: 'COMPTABLE',
        isActive: false,
        createdAt,
        invitation: { acceptedAt: null, expiresAt: invitationExpiry },
      },
    ]);

    const accounts = await service.findAllCompanyAccounts('company-1');

    expect(findMany).toHaveBeenCalledWith({
      where: {
        companyId: 'company-1',
        role: { in: ['PATRON', 'COMPTABLE', 'CONDUCTEUR'] },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        invitation: { select: { acceptedAt: true, expiresAt: true } },
      },
      orderBy: [{ role: 'asc' }, { lastName: 'asc' }, { firstName: 'asc' }],
    });
    expect(accounts).toEqual([
      {
        id: 'patron-1',
        firstName: 'Anne',
        lastName: 'Martin',
        email: 'anne@example.fr',
        role: 'PATRON',
        createdAt,
        status: 'ACTIVE',
      },
      {
        id: 'accountant-1',
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.fr',
        role: 'COMPTABLE',
        createdAt,
        status: 'INVITATION_PENDING',
      },
    ]);
  });

  it('updates only the requested worker in the authenticated company', async () => {
    findFirst.mockResolvedValue({ id: 'worker-1' });
    findUnique.mockResolvedValue({ id: 'worker-1' });
    update.mockResolvedValue({
      id: 'worker-1',
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean@example.fr',
      phone: null,
      role: 'OUVRIER',
      tauxHoraire: 18,
    });

    await service.updateOuvrier('worker-1', 'company-1', {
      firstName: ' Jean ',
      lastName: ' Dupont ',
      email: ' jean@example.fr ',
      tauxHoraire: 18,
      phone: '',
      address: '',
      numeroCv: '',
      mutuelle: '',
      contactUrgence: '',
    });

    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 'worker-1', companyId: 'company-1', role: 'OUVRIER' },
      select: { id: true },
    });
    expect(update).toHaveBeenCalledWith({
      where: { id: 'worker-1', companyId: 'company-1', role: 'OUVRIER' },
      data: {
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'jean@example.fr',
        tauxHoraire: 18,
        phone: null,
        address: null,
        numeroCv: null,
        mutuelle: null,
        contactUrgence: null,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        tauxHoraire: true,
      },
    });
  });

  it('rejects an email already used by another account', async () => {
    findFirst.mockResolvedValue({ id: 'worker-1' });
    findUnique.mockResolvedValue({ id: 'worker-2' });

    await expect(
      service.updateOuvrier('worker-1', 'company-1', {
        firstName: 'Jean',
        lastName: 'Dupont',
        email: 'shared@example.fr',
        tauxHoraire: 18,
      }),
    ).rejects.toThrow('Cette adresse email est déjà utilisée');

    expect(update).not.toHaveBeenCalled();
  });

  it('does not delete a worker outside the authenticated company', async () => {
    findFirst.mockResolvedValue(null);

    await expect(
      service.deleteOuvrier('foreign-worker', 'company-1'),
    ).rejects.toThrow(NotFoundException);

    expect(deleteUser).not.toHaveBeenCalled();
  });

  it('keeps workers with linked history and returns a clear error', async () => {
    findFirst.mockResolvedValue({ id: 'worker-1' });
    deleteUser.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Foreign key constraint', {
        code: 'P2003',
        clientVersion: '7.8.0',
      }),
    );

    await expect(
      service.deleteOuvrier('worker-1', 'company-1'),
    ).rejects.toThrow(BadRequestException);
    expect(deleteUser).toHaveBeenCalledWith({
      where: { id: 'worker-1', companyId: 'company-1', role: 'OUVRIER' },
    });
  });
});
