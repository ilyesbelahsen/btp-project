import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { PlatformAdminIdentity } from './decorators/current-platform-admin.decorator';
import type { CreateCompanyProvisioningDto } from './dto/create-company-provisioning.dto';
import { PlatformInvitationEmailService } from './platform-invitation-email.service';
import { PlatformProvisioningService } from './platform-provisioning.service';
import { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';

describe('PlatformProvisioningService', () => {
  const transaction = {
    company: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    companySubscription: { create: jest.fn() },
    subscriptionPlan: { findUnique: jest.fn(), update: jest.fn() },
    user: { create: jest.fn() },
    userInvitation: { create: jest.fn(), update: jest.fn() },
    platformAdminAuditLog: { create: jest.fn() },
  };
  const prisma = {
    user: { findMany: jest.fn() },
    company: { findUnique: jest.fn() },
    userInvitation: { update: jest.fn() },
    $transaction: jest.fn(),
  };
  const invitationEmail = {
    assertDeliveryAvailable: jest.fn(),
    sendInvitation: jest.fn(),
  };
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
  const plans = {
    findSellablePlan: jest.fn().mockResolvedValue(plan),
    assertProposedMembersFit: jest.fn(),
    assertMembersFit: jest.fn(),
    lockCompany: jest.fn(),
    listSellablePlans: jest.fn(),
    listAllPlans: jest.fn(),
  };
  const service = new PlatformProvisioningService(
    prisma as unknown as PrismaService,
    invitationEmail as unknown as PlatformInvitationEmailService,
    plans as unknown as SubscriptionPlanService,
  );
  const actor: PlatformAdminIdentity = {
    id: 'platform-admin-1',
    email: 'admin@btpmanager.fr',
    firstName: 'Admin',
    lastName: 'Plateforme',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    prisma.user.findMany.mockResolvedValue([]);
    prisma.userInvitation.update.mockResolvedValue({});
    prisma.$transaction.mockImplementation(
      (operation: (client: typeof transaction) => Promise<unknown>) =>
        operation(transaction),
    );
    transaction.company.create.mockResolvedValue({
      id: 'company-1',
      name: 'BTP Exemple',
    });
    transaction.companySubscription.create.mockResolvedValue({
      id: 'subscription-1',
      companyId: 'company-1',
      offerName: 'Essentiel',
      contractReference: 'DV-2026-10',
      status: 'ACTIVE',
      startsAt: new Date('2026-12-23T00:00:00.000Z'),
      endsAt: null,
      createdAt: new Date('2026-12-23T00:00:00.000Z'),
    });
    transaction.user.create.mockResolvedValue({
      id: 'user-1',
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'patron@exemple.fr',
      role: 'PATRON',
    });
    transaction.userInvitation.create.mockResolvedValue({
      id: 'invitation-1',
      expiresAt: new Date('2026-12-25T00:00:00.000Z'),
    });
    invitationEmail.sendInvitation.mockResolvedValue({
      status: 'MANUAL',
      activationUrl: 'http://localhost:3001/activation-compte?token=secret',
    });
  });

  it('requires a patron before creating the company or any account', async () => {
    const dto = createProvisioningDto('COMPTABLE');

    await expect(service.createCompany(dto, actor)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('creates the tenant, offer and inactive invited accounts in one transaction', async () => {
    const result = await service.createCompany(
      createProvisioningDto('PATRON'),
      actor,
    );

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(transaction.company.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          planId: 'ESSENTIEL',
          name: 'BTP Exemple',
          email: 'patron@exemple.fr',
        }),
      }),
    );
    expect(transaction.companySubscription.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          planId: 'ESSENTIEL',
          offerName: 'Essentiel',
        }),
      }),
    );
    expect(transaction.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          companyId: 'company-1',
          role: 'PATRON',
          isActive: false,
        }),
      }),
    );
    expect(transaction.userInvitation.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          companyId: 'company-1',
          userId: 'user-1',
          createdByPlatformAdminId: actor.id,
        }),
      }),
    );
    expect(transaction.platformAdminAuditLog.create).toHaveBeenCalled();
    expect(result.invitations[0]?.deliveryStatus).toBe('MANUAL');
    expect(result.invitations[0]?.activationUrl).toContain('token=secret');
  });

  it('updates a package configuration and records the change', async () => {
    transaction.subscriptionPlan.findUnique.mockResolvedValue(plan);
    transaction.subscriptionPlan.update.mockResolvedValue({
      ...plan,
      name: 'Essentiel Plus',
      monthlyPriceCents: 6900,
    });

    await expect(
      service.updatePlan(
        'ESSENTIEL',
        {
          name: 'Essentiel Plus',
          monthlyPriceCents: 6900,
          maxWorkers: 10,
          maxActiveChantiers: 3,
          maxPatrons: 1,
          maxComptables: 1,
          maxConducteurs: 1,
          monthlyAiAnalysisLimit: 3,
          isSellable: true,
        },
        actor,
      ),
    ).resolves.toMatchObject({
      id: 'ESSENTIEL',
      name: 'Essentiel Plus',
      monthlyPriceCents: 6900,
    });

    expect(transaction.platformAdminAuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: actor.id,
          action: 'SUBSCRIPTION_PLAN_UPDATED',
          details: expect.objectContaining({ planId: 'ESSENTIEL' }),
        }),
      }),
    );
  });

  function createProvisioningDto(
    role: 'PATRON' | 'COMPTABLE',
  ): CreateCompanyProvisioningDto {
    return {
      company: {
        name: ' BTP Exemple ',
        email: '',
      },
      offer: {
        planId: 'ESSENTIEL',
        contractReference: ' DV-2026-10 ',
        startsAt: '2026-12-23T00:00:00.000Z',
      },
      members: [
        {
          firstName: ' Jean ',
          lastName: ' Dupont ',
          email: ' Patron@Exemple.fr ',
          role,
        },
      ],
    };
  }
});
