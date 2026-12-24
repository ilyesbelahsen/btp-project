import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { PrismaService } from '../prisma/prisma.service';
import { SubscriptionPlanService } from './subscription-plan.service';

describe('SubscriptionPlanService', () => {
  const plan = {
    id: 'ESSENTIEL',
    name: 'Essentiel',
    monthlyPriceCents: 5900,
    maxWorkers: 10,
    maxActiveChantiers: 3,
    maxPatrons: 1,
    maxComptables: 1,
    maxConducteurs: 1,
    monthlyAiAnalysisLimit: 3,
    isSellable: true,
  };
  const transaction = {
    $queryRaw: jest.fn().mockResolvedValue([]),
    company: { findUnique: jest.fn() },
    user: { count: jest.fn() },
    chantier: { count: jest.fn() },
  };
  const service = new SubscriptionPlanService(
    {} as unknown as PrismaService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    transaction.company.findUnique.mockResolvedValue({ plan });
    transaction.user.count.mockResolvedValue(0);
    transaction.chantier.count.mockResolvedValue(0);
  });

  it('rejects an initial team that exceeds its selected role allowance', () => {
    expect(() =>
      service.assertProposedMembersFit(plan, ['PATRON', 'PATRON']),
    ).toThrow(ConflictException);
  });

  it('counts active users and unexpired invitations before reserving seats', async () => {
    transaction.user.count.mockResolvedValue(1);

    await expect(
      service.assertMembersFit(
        'company-1',
        ['PATRON'],
        transaction as unknown as Prisma.TransactionClient,
      ),
    ).rejects.toThrow(ConflictException);

    expect(transaction.user.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          companyId: 'company-1',
          role: 'PATRON',
          OR: [
            { isActive: true },
            {
              invitation: {
                is: {
                  acceptedAt: null,
                  expiresAt: { gt: expect.any(Date) },
                },
              },
            },
          ],
        }),
      }),
    );
  });

  it('counts paused chantiers against the active chantier allowance', async () => {
    transaction.chantier.count.mockResolvedValue(3);

    await expect(
      service.assertChantierCapacity(
        'company-1',
        transaction as unknown as Prisma.TransactionClient,
      ),
    ).rejects.toThrow(ConflictException);

    expect(transaction.chantier.count).toHaveBeenCalledWith({
      where: {
        companyId: 'company-1',
        status: { in: ['EN_COURS', 'EN_PAUSE'] },
      },
    });
  });

  it('rejects assigning a plan below the company existing usage', async () => {
    transaction.user.count.mockResolvedValueOnce(11);

    await expect(
      service.assertCompanyFitsPlan(
        'company-1',
        plan,
        transaction as unknown as Prisma.TransactionClient,
      ),
    ).rejects.toMatchObject({
      response: {
        code: 'SUBSCRIPTION_LIMIT_REACHED',
        resource: 'ouvriers',
        limit: 10,
        used: 11,
        requested: 0,
      },
    });
  });
});
