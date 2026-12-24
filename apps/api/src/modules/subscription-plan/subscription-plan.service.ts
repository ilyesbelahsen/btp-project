import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const planSelect = {
  id: true,
  name: true,
  monthlyPriceCents: true,
  maxWorkers: true,
  maxActiveChantiers: true,
  maxPatrons: true,
  maxComptables: true,
  maxConducteurs: true,
  monthlyAiAnalysisLimit: true,
  isSellable: true,
} satisfies Prisma.SubscriptionPlanSelect;

type Plan = Prisma.SubscriptionPlanGetPayload<{ select: typeof planSelect }>;
type MemberRole = Exclude<Role, 'ADMIN'>;
type PlanTransaction = Prisma.TransactionClient;

const roleConfiguration = {
  OUVRIER: { limit: 'maxWorkers', label: 'ouvriers' },
  PATRON: { limit: 'maxPatrons', label: 'patrons' },
  COMPTABLE: { limit: 'maxComptables', label: 'comptables' },
  CONDUCTEUR: { limit: 'maxConducteurs', label: 'conducteurs' },
} as const satisfies Record<
  MemberRole,
  { limit: keyof Plan; label: string }
>;

@Injectable()
export class SubscriptionPlanService {
  constructor(private readonly prisma: PrismaService) {}

  listSellablePlans() {
    return this.prisma.subscriptionPlan.findMany({
      where: { isSellable: true },
      orderBy: { monthlyPriceCents: 'asc' },
      select: planSelect,
    });
  }

  listAllPlans() {
    return this.prisma.subscriptionPlan.findMany({
      orderBy: [{ monthlyPriceCents: 'asc' }, { name: 'asc' }],
      select: planSelect,
    });
  }

  async findSellablePlan(planId: string): Promise<Plan> {
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: { id: planId, isSellable: true },
      select: planSelect,
    });
    if (!plan) throw new NotFoundException('Forfait introuvable');
    return plan;
  }

  async getCompanyOverview(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: {
        aiMonthlyAnalysisLimit: true,
        plan: { select: planSelect },
      },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    const periodStart = currentPeriodStart();
    const [workers, patrons, comptables, conducteurs, activeChantiers, period] =
      await Promise.all([
        this.countMembers(this.prisma, companyId, 'OUVRIER'),
        this.countMembers(this.prisma, companyId, 'PATRON'),
        this.countMembers(this.prisma, companyId, 'COMPTABLE'),
        this.countMembers(this.prisma, companyId, 'CONDUCTEUR'),
        this.prisma.chantier.count({
          where: {
            companyId,
            status: { in: ['EN_COURS', 'EN_PAUSE'] },
          },
        }),
        this.prisma.companyAiUsagePeriod.findUnique({
          where: { companyId_periodStart: { companyId, periodStart } },
          select: { analysesCount: true },
        }),
      ]);
    const monthlyAiAnalysisLimit =
      company.plan.monthlyAiAnalysisLimit ??
      company.aiMonthlyAnalysisLimit;

    return {
      id: company.plan.id,
      name: company.plan.name,
      isLegacy: !company.plan.isSellable,
      monthlyPriceCents: company.plan.monthlyPriceCents,
      limits: {
        workers: company.plan.maxWorkers,
        activeChantiers: company.plan.maxActiveChantiers,
        patrons: company.plan.maxPatrons,
        comptables: company.plan.maxComptables,
        conducteurs: company.plan.maxConducteurs,
        monthlyAiAnalyses: monthlyAiAnalysisLimit,
      },
      usage: {
        workers,
        activeChantiers,
        patrons,
        comptables,
        conducteurs,
        monthlyAiAnalyses: period?.analysesCount ?? 0,
      },
    };
  }

  async lockCompany(transaction: PlanTransaction, companyId: string) {
    await transaction.$queryRaw(
      Prisma.sql`SELECT "id" FROM "Company" WHERE "id" = ${companyId} FOR UPDATE`,
    );
  }

  async assertMembersFit(
    companyId: string,
    requestedRoles: MemberRole[],
    transaction: PlanTransaction,
  ) {
    await this.lockCompany(transaction, companyId);
    const company = await transaction.company.findUnique({
      where: { id: companyId },
      select: { plan: { select: planSelect } },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    for (const [role, configuration] of Object.entries(roleConfiguration) as [
      MemberRole,
      (typeof roleConfiguration)[MemberRole],
    ][]) {
      const requested = requestedRoles.filter(
        (requestedRole) => requestedRole === role,
      ).length;
      if (requested === 0) continue;
      const limit = company.plan[configuration.limit];
      if (limit === null) continue;

      const used = await this.countMembers(transaction, companyId, role);
      this.assertWithinLimit(
        company.plan,
        configuration.label,
        limit,
        used,
        requested,
      );
    }
  }

  assertProposedMembersFit(plan: Plan, requestedRoles: MemberRole[]) {
    for (const [role, configuration] of Object.entries(roleConfiguration) as [
      MemberRole,
      (typeof roleConfiguration)[MemberRole],
    ][]) {
      const requested = requestedRoles.filter(
        (requestedRole) => requestedRole === role,
      ).length;
      const limit = plan[configuration.limit];
      if (limit !== null && requested > limit) {
        this.assertWithinLimit(plan, configuration.label, limit, 0, requested);
      }
    }
  }

  async assertCompanyFitsPlan(
    companyId: string,
    plan: Plan,
    transaction: PlanTransaction,
  ) {
    for (const [role, configuration] of Object.entries(roleConfiguration) as [
      MemberRole,
      (typeof roleConfiguration)[MemberRole],
    ][]) {
      const limit = plan[configuration.limit];
      if (limit === null) continue;
      const used = await this.countMembers(transaction, companyId, role);
      this.assertWithinLimit(plan, configuration.label, limit, used, 0);
    }

    const chantierLimit = plan.maxActiveChantiers;
    if (chantierLimit === null) return;
    const activeChantiers = await transaction.chantier.count({
      where: {
        companyId,
        status: { in: ['EN_COURS', 'EN_PAUSE'] },
      },
    });
    this.assertWithinLimit(
      plan,
      'chantiers actifs',
      chantierLimit,
      activeChantiers,
      0,
    );
  }

  async assertChantierCapacity(
    companyId: string,
    transaction: PlanTransaction,
  ) {
    await this.lockCompany(transaction, companyId);
    const company = await transaction.company.findUnique({
      where: { id: companyId },
      select: { plan: { select: planSelect } },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    const limit = company.plan.maxActiveChantiers;
    if (limit === null) return;
    const used = await transaction.chantier.count({
      where: {
        companyId,
        status: { in: ['EN_COURS', 'EN_PAUSE'] },
      },
    });
    this.assertWithinLimit(company.plan, 'chantiers actifs', limit, used, 1);
  }

  private async countMembers(
    client: Prisma.TransactionClient | PrismaService,
    companyId: string,
    role: MemberRole,
  ) {
    return client.user.count({
      where: {
        companyId,
        role,
        OR: [
          { isActive: true },
          {
            invitation: {
              is: {
                acceptedAt: null,
                expiresAt: { gt: new Date() },
              },
            },
          },
        ],
      },
    });
  }

  private assertWithinLimit(
    plan: Plan,
    resource: string,
    limit: number,
    used: number,
    requested: number,
  ) {
    if (used + requested <= limit) return;
    throw new ConflictException({
      code: 'SUBSCRIPTION_LIMIT_REACHED',
      message: `Le forfait ${plan.name} autorise ${limit} ${resource}. ${used} place(s) sont déjà utilisée(s).`,
      planId: plan.id,
      resource,
      limit,
      used,
      requested,
    });
  }
}

function currentPeriodStart(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}
