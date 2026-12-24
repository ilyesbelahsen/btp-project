import { BadRequestException, ConflictException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import type { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';
import { ChantierService } from './chantier.service';

describe('ChantierService', () => {
  function createService() {
    const chantier = {
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      deleteMany: jest.fn(),
    };
    const pointage = { findFirst: jest.fn(), deleteMany: jest.fn() };
    const depense = { deleteMany: jest.fn() };
    const noteFrais = { findFirst: jest.fn() };
    const tacheChantier = { findMany: jest.fn() };
    const situation = { findMany: jest.fn(), findFirst: jest.fn() };
    const facture = { findUnique: jest.fn(), findFirst: jest.fn() };
    const user = { findFirst: jest.fn() };
    const transaction = {
      chantier,
      pointage,
      depense,
      noteFrais,
      tacheChantier,
      situation,
      facture,
      user,
    };
    const prisma = {
      chantier,
      pointage,
      depense,
      noteFrais,
      tacheChantier,
      situation,
      facture,
      user,
      $transaction: jest.fn(
        async (callback: (tx: typeof transaction) => Promise<unknown>) =>
          callback(transaction),
      ),
    } as unknown as PrismaService;
    return {
      service: new ChantierService(
        prisma,
        {} as unknown as SubscriptionPlanService,
      ),
      chantier,
      pointage,
      depense,
      noteFrais,
      tacheChantier,
      situation,
      facture,
      user,
    };
  }

  it('refuses to terminate while any task is below the guarantee-adjusted ceiling', async () => {
    const { service, chantier, tacheChantier, situation, facture } =
      createService();
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      status: 'EN_COURS',
      retenueGarantieActive: true,
      tauxRetenueGarantie: 5,
    });
    tacheChantier.findMany.mockResolvedValue([
      { id: 'task-1', libelle: 'Gros œuvre' },
      { id: 'task-2', libelle: 'Toiture' },
    ]);
    situation.findMany.mockResolvedValue([
      {
        lignes: [
          { tacheId: 'task-1', avancementCumule: 95 },
          { tacheId: 'task-2', avancementCumule: 94 },
        ],
      },
    ]);
    facture.findUnique.mockResolvedValue(null);

    await expect(service.terminer('chantier-1', 'company-1')).rejects.toThrow(
      BadRequestException,
    );
    expect(chantier.updateMany).not.toHaveBeenCalled();
  });

  it('allows termination once every task reaches the applicable ceiling', async () => {
    const { service, chantier, tacheChantier, situation, facture } =
      createService();
    chantier.findFirst.mockResolvedValue({
      id: 'chantier-1',
      status: 'EN_COURS',
      retenueGarantieActive: true,
      tauxRetenueGarantie: 5,
    });

    tacheChantier.findMany.mockResolvedValue([
      { id: 'task-1', libelle: 'Gros œuvre' },
      { id: 'task-2', libelle: 'Toiture' },
    ]);
    situation.findMany.mockResolvedValue([
      {
        lignes: [
          { tacheId: 'task-1', avancementCumule: 95 },
          { tacheId: 'task-2', avancementCumule: 95 },
        ],
      },
    ]);
    facture.findUnique.mockResolvedValue(null);
    chantier.updateMany.mockResolvedValue({ count: 1 });
    chantier.findUniqueOrThrow.mockResolvedValue({
      budget: 100,
      coefficient: 1,
      marge: 0,
      status: 'TERMINE',
    });

    await service.terminer('chantier-1', 'company-1');

    expect(chantier.updateMany).toHaveBeenCalledWith({
      where: { id: 'chantier-1', companyId: 'company-1', status: 'EN_COURS' },
      data: { status: 'TERMINE' },
    });
  });

  it('only assigns users with the worker role to a chantier', async () => {
    const { service, chantier, user } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-1' });
    user.findFirst.mockResolvedValue(null);

    await expect(
      service.assignOuvrier('chantier-1', 'user-1', 'company-1'),
    ).rejects.toThrow('Ouvrier introuvable');

    expect(user.findFirst).toHaveBeenCalledWith({
      where: { id: 'user-1', companyId: 'company-1', role: 'OUVRIER' },
      select: { id: true },
    });
    expect(chantier.update).not.toHaveBeenCalled();
  });

  it('only lists conducteurs belonging to the chantier company', async () => {
    const { service, chantier } = createService();
    chantier.findFirst.mockResolvedValue({ conducteurs: [] });

    await service.getConducteursAffectes('chantier-1', 'company-1');

    expect(chantier.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'chantier-1', companyId: 'company-1' },
        include: {
          conducteurs: expect.objectContaining({
            where: { companyId: 'company-1' },
          }),
        },
      }),
    );
  });

  it('only lists ouvriers belonging to the chantier company', async () => {
    const { service, chantier } = createService();
    chantier.findFirst.mockResolvedValue({ ouvriers: [] });

    await service.getOuvriersAffectes('chantier-1', 'company-1');

    expect(chantier.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'chantier-1', companyId: 'company-1' },
        include: {
          ouvriers: expect.objectContaining({
            where: { companyId: 'company-1' },
          }),
        },
      }),
    );
  });

  it('does not disconnect a conductor outside the current company', async () => {
    const { service, chantier, user } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-1' });
    user.findFirst.mockResolvedValue(null);

    await expect(
      service.removeConducteur('chantier-1', 'foreign-user', 'company-1'),
    ).rejects.toThrow('Conducteur introuvable');
    expect(chantier.update).not.toHaveBeenCalled();
  });

  it('refuses deletion while a pointage is active', async () => {
    const { service, chantier, pointage, depense } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-1' });
    pointage.findFirst.mockResolvedValue({ status: 'EN_COURS' });

    await expect(service.remove('chantier-1', 'company-1')).rejects.toThrow(
      ConflictException,
    );
    expect(depense.deleteMany).not.toHaveBeenCalled();
    expect(chantier.deleteMany).not.toHaveBeenCalled();
  });

  it('preserves a chantier with financial history', async () => {
    const { service, chantier, pointage, noteFrais } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-1' });
    pointage.findFirst.mockResolvedValue(null);
    noteFrais.findFirst.mockResolvedValue({ id: 'note-1' });

    await expect(service.remove('chantier-1', 'company-1')).rejects.toThrow(
      ConflictException,
    );
    expect(chantier.deleteMany).not.toHaveBeenCalled();
  });

  it('deletes only disposable tenant data when removing a chantier', async () => {
    const {
      service,
      chantier,
      pointage,
      depense,
      noteFrais,
      situation,
      facture,
    } = createService();
    chantier.findFirst.mockResolvedValue({ id: 'chantier-1' });
    pointage.findFirst.mockResolvedValue(null);
    noteFrais.findFirst.mockResolvedValue(null);
    situation.findFirst.mockResolvedValue(null);
    facture.findFirst.mockResolvedValue(null);
    depense.deleteMany.mockResolvedValue({ count: 0 });
    pointage.deleteMany.mockResolvedValue({ count: 0 });
    chantier.deleteMany.mockResolvedValue({ count: 1 });

    await service.remove('chantier-1', 'company-1');

    expect(pointage.deleteMany).toHaveBeenCalledWith({
      where: {
        chantierId: 'chantier-1',
        companyId: 'company-1',
        status: { in: ['TERMINE', 'SOUMIS', 'REJETE'] },
      },
    });
    expect(chantier.deleteMany).toHaveBeenCalledWith({
      where: { id: 'chantier-1', companyId: 'company-1' },
    });
  });
});
