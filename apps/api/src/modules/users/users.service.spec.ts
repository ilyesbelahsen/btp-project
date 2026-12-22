import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const findFirst = jest.fn();
  const findUnique = jest.fn();
  const update = jest.fn();
  const deleteUser = jest.fn();
  const service = new UsersService({
    user: { findFirst, findUnique, update, delete: deleteUser },
  } as unknown as PrismaService);

  beforeEach(() => {
    jest.clearAllMocks();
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
      where: { id: 'worker-1' },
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
  });
});
