import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import type { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';
import { ChantierService } from './chantier.service';

describe('ChantierService', () => {
  function createService() {
    const chantier = {
      findFirst: jest.fn(),
      updateMany: jest.fn(),
      findUniqueOrThrow: jest.fn(),
    };
    const tacheChantier = { findMany: jest.fn() };
    const situation = { findMany: jest.fn() };
    const facture = { findUnique: jest.fn() };
    const prisma = {
      chantier,
      tacheChantier,
      situation,
      facture,
    } as unknown as PrismaService;
    return {
      service: new ChantierService(
        prisma,
        {} as unknown as SubscriptionPlanService,
      ),
      chantier,
      tacheChantier,
      situation,
      facture,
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
});
