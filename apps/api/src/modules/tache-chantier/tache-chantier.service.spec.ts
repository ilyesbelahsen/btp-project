import { ConflictException, NotFoundException } from '@nestjs/common';
import { TacheChantierService } from './tache-chantier.service';

describe('TacheChantierService', () => {
  function createService() {
    const chantier = { findFirst: jest.fn() };
    const facture = { findFirst: jest.fn() };
    const tacheChantier = {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      updateMany: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      findMany: jest.fn(),
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    };
    const prisma = {
      chantier,
      facture,
      tacheChantier,
      $transaction: jest.fn((callback: (transaction: never) => unknown) =>
        callback({ chantier, facture, tacheChantier } as never),
      ),
    };

    return {
      service: new TacheChantierService(prisma as never),
      prisma,
      chantier,
      facture,
    };
  }

  it('hides task prices and budgets from workers while preserving the mobile contract', async () => {
    const { service, chantier, prisma } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-a' });
    prisma.tacheChantier.findMany.mockResolvedValue([
      {
        id: 'task-a',
        libelle: 'Maçonnerie',
        prixVenduHT: 1200,
        budgetMainOeuvre: 500,
        budgetMateriaux: 300,
      },
    ]);

    await expect(
      service.findByChantier('chantier-a', 'company-a', 'worker-a', 'OUVRIER'),
    ).resolves.toEqual([
      {
        id: 'task-a',
        libelle: 'Maçonnerie',
        prixVenduHT: null,
        budgetMainOeuvre: null,
        budgetMateriaux: null,
      },
    ]);
    expect(prisma.tacheChantier.findMany).toHaveBeenCalledWith({
      where: { chantierId: 'chantier-a', companyId: 'company-a' },
      orderBy: { createdAt: 'asc' },
      select: { id: true, libelle: true },
    });
  });

  it('scopes task updates to the current company and chantier', async () => {
    const { service, prisma } = createService();
    prisma.tacheChantier.findUnique.mockResolvedValue(null);

    await expect(
      service.update('task-from-other-company', 'chantier-a', 'company-a', {}),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.tacheChantier.findUnique).toHaveBeenCalledWith({
      where: {
        id: 'task-from-other-company',
        chantierId: 'chantier-a',
        companyId: 'company-a',
      },
    });
    expect(prisma.tacheChantier.updateMany).not.toHaveBeenCalled();
  });

  it('scopes task deletion to the current company and chantier', async () => {
    const { service, prisma } = createService();
    prisma.tacheChantier.findUnique.mockResolvedValue(null);

    await expect(
      service.remove('task-from-other-company', 'chantier-a', 'company-a'),
    ).rejects.toThrow(NotFoundException);

    expect(prisma.tacheChantier.findUnique).toHaveBeenCalledWith({
      where: {
        id: 'task-from-other-company',
        chantierId: 'chantier-a',
        companyId: 'company-a',
      },
      select: { id: true },
    });
    expect(prisma.tacheChantier.deleteMany).not.toHaveBeenCalled();
  });

  it('refuses to delete a task used by historical records', async () => {
    const { service, prisma, facture } = createService();
    prisma.tacheChantier.findUnique.mockResolvedValue({ id: 'task-a' });
    facture.findFirst.mockResolvedValue(null);
    prisma.tacheChantier.findFirst.mockResolvedValue({ id: 'task-a' });

    await expect(
      service.remove('task-a', 'chantier-a', 'company-a'),
    ).rejects.toThrow(ConflictException);

    expect(prisma.tacheChantier.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'task-a',
        chantierId: 'chantier-a',
        companyId: 'company-a',
        OR: [
          { depenses: { some: {} } },
          { repartitions: { some: {} } },
          { lignesSituation: { some: {} } },
        ],
      },
      select: { id: true },
    });
    expect(prisma.tacheChantier.deleteMany).not.toHaveBeenCalled();
  });

  it('replaces chantier tasks inside one tenant-scoped transaction', async () => {
    const { service, prisma, chantier, facture } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-a' });
    facture.findFirst.mockResolvedValue(null);
    prisma.tacheChantier.deleteMany.mockResolvedValue({ count: 2 });
    prisma.tacheChantier.createMany.mockResolvedValue({ count: 1 });

    await service.saveBatch('chantier-a', 'company-a', {
      taches: [{ libelle: 'Maçonnerie' }],
    });

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(chantier.findFirst).toHaveBeenCalledWith({
      where: { id: 'chantier-a', companyId: 'company-a' },
      select: { id: true },
    });
    expect(facture.findFirst).toHaveBeenCalledWith({
      where: {
        chantierId: 'chantier-a',
        companyId: 'company-a',
        type: 'RETOUR_GARANTIE',
      },
      select: { id: true },
    });
    expect(prisma.tacheChantier.findFirst).toHaveBeenCalledWith({
      where: {
        chantierId: 'chantier-a',
        companyId: 'company-a',
        OR: [
          { depenses: { some: {} } },
          { repartitions: { some: {} } },
          { lignesSituation: { some: {} } },
        ],
      },
      select: { id: true },
    });
    expect(prisma.tacheChantier.deleteMany).toHaveBeenCalledWith({
      where: { chantierId: 'chantier-a', companyId: 'company-a' },
    });
    expect(prisma.tacheChantier.createMany).toHaveBeenCalledWith({
      data: [
        {
          chantierId: 'chantier-a',
          companyId: 'company-a',
          libelle: 'Maçonnerie',
          prixVenduHT: null,
          budgetMainOeuvre: null,
          budgetMateriaux: null,
        },
      ],
    });
  });

  it('does not replace tasks when existing tasks have historical references', async () => {
    const { service, chantier, facture, prisma } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-a' });
    facture.findFirst.mockResolvedValue(null);
    prisma.tacheChantier.findFirst.mockResolvedValue({ id: 'task-a' });

    await expect(
      service.saveBatch('chantier-a', 'company-a', {
        taches: [{ libelle: 'Nouvelle tâche' }],
      }),
    ).rejects.toThrow(ConflictException);

    expect(prisma.tacheChantier.deleteMany).not.toHaveBeenCalled();
    expect(prisma.tacheChantier.createMany).not.toHaveBeenCalled();
  });

  it('propagates batch creation failures so the transaction can roll back', async () => {
    const { service, prisma, chantier, facture } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-a' });
    facture.findFirst.mockResolvedValue(null);
    prisma.tacheChantier.deleteMany.mockResolvedValue({ count: 2 });
    prisma.tacheChantier.createMany.mockRejectedValue(
      new Error('task batch failed'),
    );

    await expect(
      service.saveBatch('chantier-a', 'company-a', {
        taches: [{ libelle: 'Maçonnerie' }],
      }),
    ).rejects.toThrow('task batch failed');
  });
});
