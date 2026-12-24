import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import type { PlatformAdminIdentity } from './decorators/current-platform-admin.decorator';
import { TENANT_ROLES } from './dto/create-company-provisioning.dto';
import type {
  CreateCompanyInvitationsDto,
  CreateCompanyProvisioningDto,
  InviteCompanyMemberDto,
  TenantRole,
} from './dto/create-company-provisioning.dto';
import type { UpdateSubscriptionPlanDto } from './dto/update-subscription-plan.dto';
import { PlatformInvitationEmailService } from './platform-invitation-email.service';
import { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';

const INVITATION_LIFETIME_HOURS = 48;
const PASSWORD_SALT_ROUNDS = 12;

type PreparedMember = {
  firstName: string;
  lastName: string;
  email: string;
  role: TenantRole;
  passwordHash: string;
  rawToken: string;
  tokenHash: string;
};

type PreparedInvitation = {
  member: PreparedMember;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: TenantRole;
  };
  invitation: { id: string; expiresAt: Date };
};

@Injectable()
export class PlatformProvisioningService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly invitationEmail: PlatformInvitationEmailService,
    private readonly plans: SubscriptionPlanService,
  ) {}

  async getOverview() {
    const now = new Date();
    const [companyCount, activeContractCount, activeMemberCount, pendingInvitationCount] =
      await Promise.all([
        this.prisma.company.count(),
        this.prisma.companySubscription.count({
          where: { status: 'ACTIVE', OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
        }),
        this.prisma.user.count({ where: { isActive: true } }),
        this.prisma.userInvitation.count({
          where: { acceptedAt: null, expiresAt: { gt: now } },
        }),
      ]);

    return {
      companyCount,
      activeContractCount,
      activeMemberCount,
      pendingInvitationCount,
    };
  }

  listPlans() {
    return this.plans.listSellablePlans();
  }

  listPlanCatalog() {
    return this.plans.listAllPlans();
  }

  async updatePlan(
    planId: string,
    input: UpdateSubscriptionPlanDto,
    actor: PlatformAdminIdentity,
  ) {
    if (planId === 'HISTORIQUE') {
      throw new BadRequestException(
        'Le forfait historique ne peut pas être modifié',
      );
    }

    return this.prisma.$transaction(async (transaction) => {
      const previous = await transaction.subscriptionPlan.findUnique({
        where: { id: planId },
        select: {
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
        },
      });
      if (!previous) throw new NotFoundException('Forfait introuvable');

      const updated = await transaction.subscriptionPlan.update({
        where: { id: planId },
        data: input,
        select: {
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
        },
      });
      await transaction.platformAdminAuditLog.create({
        data: {
          actorId: actor.id,
          action: 'SUBSCRIPTION_PLAN_UPDATED',
          details: { planId, previous, updated },
        },
      });
      return updated;
    });
  }

  async findCompanies(search?: string) {
    const searchTerm = search?.trim();
    const companies = await this.prisma.company.findMany({
      where: searchTerm
        ? {
            OR: [
              { name: { contains: searchTerm, mode: 'insensitive' } },
              { legalName: { contains: searchTerm, mode: 'insensitive' } },
              { siret: { contains: searchTerm } },
            ],
          }
        : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        name: true,
        legalName: true,
        siret: true,
        city: true,
        createdAt: true,
        plan: {
          select: {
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
          },
        },
        subscriptions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            offerName: true,
            contractReference: true,
            status: true,
            startsAt: true,
            endsAt: true,
          },
        },
        users: { select: { id: true, isActive: true } },
      },
    });

    return companies.map(({ users, ...company }) => ({
      ...company,
      plan: { ...company.plan, isLegacy: !company.plan.isSellable },
      memberCount: users.length,
      activeMemberCount: users.filter((user) => user.isActive).length,
    }));
  }

  async findCompany(id: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        legalName: true,
        siret: true,
        email: true,
        phone: true,
        address: true,
        postalCode: true,
        city: true,
        createdAt: true,
        plan: {
          select: {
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
          },
        },
        subscriptions: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            offerName: true,
            contractReference: true,
            status: true,
            startsAt: true,
            endsAt: true,
            createdAt: true,
          },
        },
        users: {
          orderBy: [{ role: 'asc' }, { lastName: 'asc' }],
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
            invitation: {
              select: {
                id: true,
                expiresAt: true,
                acceptedAt: true,
                deliveryStatus: true,
                emailSentAt: true,
              },
            },
          },
        },
      },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    return {
      ...company,
      plan: { ...company.plan, isLegacy: !company.plan.isSellable },
    };
  }

  async createCompany(
    dto: CreateCompanyProvisioningDto,
    actor: PlatformAdminIdentity,
  ) {
    const plan = await this.plans.findSellablePlan(dto.offer.planId);
    this.plans.assertProposedMembersFit(
      plan,
      dto.members.map((member) => member.role),
    );
    const members = await this.prepareMembers(dto.members, true);
    this.invitationEmail.assertDeliveryAvailable();
    const startsAt = new Date(dto.offer.startsAt);
    const endsAt = dto.offer.endsAt ? new Date(dto.offer.endsAt) : null;
    if (endsAt && endsAt <= startsAt) {
      throw new BadRequestException(
        'La fin du contrat doit être postérieure à sa date de début',
      );
    }

    await this.assertEmailsAvailable(members);
    const offerName = plan.name;
    const companyData = {
      planId: plan.id,
      name: dto.company.name.trim(),
      legalName: this.nullableTrimmed(dto.company.legalName),
      siret: this.nullableTrimmed(dto.company.siret),
      address: this.nullableTrimmed(dto.company.address),
      postalCode: this.nullableTrimmed(dto.company.postalCode),
      city: this.nullableTrimmed(dto.company.city),
      phone: this.nullableTrimmed(dto.company.phone),
      email:
        this.nullableTrimmed(dto.company.email) ??
        members.find((member) => member.role === 'PATRON')?.email ??
        null,
    };

    const provisioned = await this.prisma.$transaction(async (transaction) => {
      const company = await transaction.company.create({
        data: companyData,
        select: { id: true, name: true },
      });
      const subscription = await transaction.companySubscription.create({
        data: {
          companyId: company.id,
          planId: plan.id,
          offerName,
          contractReference: this.nullableTrimmed(dto.offer.contractReference),
          startsAt,
          endsAt,
          createdByPlatformAdminId: actor.id,
        },
      });
      const invitations: PreparedInvitation[] = [];

      for (const member of members) {
        const user = await transaction.user.create({
          data: {
            firstName: member.firstName,
            lastName: member.lastName,
            email: member.email,
            password: member.passwordHash,
            isActive: false,
            role: member.role,
            companyId: company.id,
          },
          select: { id: true, firstName: true, lastName: true, email: true, role: true },
        });
        const invitation = await transaction.userInvitation.create({
          data: {
            companyId: company.id,
            userId: user.id,
            tokenHash: member.tokenHash,
            expiresAt: this.invitationExpiry(),
            createdByPlatformAdminId: actor.id,
          },
          select: { id: true, expiresAt: true },
        });
        invitations.push({
          member,
          user: { ...user, role: member.role },
          invitation,
        });
      }

      await transaction.platformAdminAuditLog.create({
        data: {
          actorId: actor.id,
          companyId: company.id,
          action: 'COMPANY_PROVISIONED',
          details: {
            planId: plan.id,
            offerName,
            invitationCount: invitations.length,
            roles: members.map((member) => member.role),
          },
        },
      });

      return { company, subscription, invitations };
    });

    const invitations = await this.deliverInvitations(
      provisioned.company.name,
      provisioned.invitations,
    );

    return {
      company: provisioned.company,
      subscription: provisioned.subscription,
      invitations,
    };
  }

  async inviteMembers(
    companyId: string,
    dto: CreateCompanyInvitationsDto,
    actor: PlatformAdminIdentity,
  ) {
    this.invitationEmail.assertDeliveryAvailable();
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true, name: true },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    const members = await this.prepareMembers(dto.members, false);
    await this.assertEmailsAvailable(members);
    const invitations = await this.prisma.$transaction(async (transaction) => {
      await this.plans.assertMembersFit(
        companyId,
        members.map((member) => member.role),
        transaction,
      );
      const created: PreparedInvitation[] = [];
      for (const member of members) {
        const user = await transaction.user.create({
          data: {
            firstName: member.firstName,
            lastName: member.lastName,
            email: member.email,
            password: member.passwordHash,
            isActive: false,
            role: member.role,
            companyId,
          },
          select: { id: true, firstName: true, lastName: true, email: true, role: true },
        });
        const invitation = await transaction.userInvitation.create({
          data: {
            companyId,
            userId: user.id,
            tokenHash: member.tokenHash,
            expiresAt: this.invitationExpiry(),
            createdByPlatformAdminId: actor.id,
          },
          select: { id: true, expiresAt: true },
        });
        created.push({
          member,
          user: { ...user, role: member.role },
          invitation,
        });
      }
      await transaction.platformAdminAuditLog.create({
        data: {
          actorId: actor.id,
          companyId,
          action: 'COMPANY_MEMBERS_INVITED',
          details: { invitationCount: created.length, roles: members.map((member) => member.role) },
        },
      });
      return created;
    });

    return {
      invitations: await this.deliverInvitations(company.name, invitations),
    };
  }

  async resendInvitation(invitationId: string, actor: PlatformAdminIdentity) {
    this.invitationEmail.assertDeliveryAvailable();
    const invitation = await this.prisma.userInvitation.findUnique({
      where: { id: invitationId },
      select: {
        id: true,
        companyId: true,
        userId: true,
        acceptedAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
            isActive: true,
            company: { select: { name: true } },
          },
        },
      },
    });
    if (!invitation || invitation.acceptedAt || invitation.user.isActive) {
      throw new NotFoundException('Invitation en attente introuvable');
    }
    const role = TENANT_ROLES.find(
      (tenantRole) => tenantRole === invitation.user.role,
    );
    if (!role) throw new NotFoundException('Invitation en attente introuvable');

    const rawToken = randomBytes(32).toString('base64url');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = this.invitationExpiry();
    const updatedInvitation = await this.prisma.$transaction(async (transaction) => {
      const updated = await transaction.userInvitation.update({
        where: { id: invitation.id },
        data: {
          tokenHash,
          expiresAt,
          deliveryStatus: 'PENDING',
          emailSentAt: null,
        },
      });
      await transaction.platformAdminAuditLog.create({
        data: {
          actorId: actor.id,
          companyId: invitation.companyId,
          action: 'INVITATION_RESENT',
          details: { invitationId },
        },
      });
      return updated;
    });

    const delivered = await this.deliverOneInvitation(
      invitation.user.company.name,
      { ...invitation.user, role },
      updatedInvitation.id,
      expiresAt,
      rawToken,
    );
    return delivered;
  }

  async setUserStatus(
    userId: string,
    isActive: boolean,
    actor: PlatformAdminIdentity,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        companyId: true,
        isActive: true,
        invitation: { select: { acceptedAt: true } },
      },
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    if (isActive && user.invitation && !user.invitation.acceptedAt) {
      throw new BadRequestException(
        'L’utilisateur doit d’abord activer son invitation',
      );
    }

    if (!isActive && user.isActive && user.role === 'PATRON') {
      const otherActiveOwners = await this.prisma.user.count({
        where: {
          companyId: user.companyId,
          role: 'PATRON',
          isActive: true,
          id: { not: user.id },
        },
      });
      if (otherActiveOwners === 0) {
        throw new BadRequestException(
          'L’entreprise doit conserver au moins un patron actif',
        );
      }
    }

    const updated = await this.prisma.$transaction(async (transaction) => {
      if (isActive && !user.isActive && user.role !== 'ADMIN') {
        await this.plans.assertMembersFit(
          user.companyId,
          [user.role],
          transaction,
        );
      } else {
        await this.plans.lockCompany(transaction, user.companyId);
      }
      const nextUser = await transaction.user.update({
        where: { id: user.id },
        data: { isActive },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          isActive: true,
        },
      });
      await transaction.platformAdminAuditLog.create({
        data: {
          actorId: actor.id,
          companyId: user.companyId,
          action: isActive ? 'USER_REACTIVATED' : 'USER_DEACTIVATED',
          details: { userId: user.id, role: user.role },
        },
      });
      return nextUser;
    });
    return updated;
  }

  async setCompanyPlan(
    companyId: string,
    planId: string,
    actor: PlatformAdminIdentity,
  ) {
    const plan = await this.plans.findSellablePlan(planId);
    return this.prisma.$transaction(async (transaction) => {
      await this.plans.lockCompany(transaction, companyId);
      const company = await transaction.company.findUnique({
        where: { id: companyId },
        select: { planId: true },
      });
      if (!company) throw new NotFoundException('Entreprise introuvable');

      await this.plans.assertCompanyFitsPlan(
        companyId,
        plan,
        transaction,
      );
      const updatedCompany = await transaction.company.update({
        where: { id: companyId },
        data: { planId: plan.id },
        select: {
          id: true,
          plan: {
            select: {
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
            },
          },
        },
      });
      await transaction.platformAdminAuditLog.create({
        data: {
          actorId: actor.id,
          companyId,
          action: 'COMPANY_PLAN_CHANGED',
          details: { previousPlanId: company.planId, planId: plan.id },
        },
      });
      return {
        ...updatedCompany,
        plan: { ...updatedCompany.plan, isLegacy: !updatedCompany.plan.isSellable },
      };
    });
  }

  private async prepareMembers(
    members: InviteCompanyMemberDto[],
    requirePatron: boolean,
  ): Promise<PreparedMember[]> {
    const normalizedMembers = members.map((member) => ({
      firstName: member.firstName.trim(),
      lastName: member.lastName.trim(),
      email: member.email.trim().toLowerCase(),
      role: member.role,
    }));
    const distinctEmails = new Set(
      normalizedMembers.map((member) => member.email),
    );
    if (distinctEmails.size !== normalizedMembers.length) {
      throw new ConflictException(
        'Une même adresse e-mail ne peut être invitée qu’une seule fois',
      );
    }
    if (
      requirePatron &&
      !normalizedMembers.some((member) => member.role === 'PATRON')
    ) {
      throw new BadRequestException(
        'Ajoutez au moins un patron comme responsable de l’entreprise',
      );
    }
    if (normalizedMembers.some((member) => !member.firstName || !member.lastName)) {
      throw new BadRequestException('Le prénom et le nom sont obligatoires');
    }

    return Promise.all(
      normalizedMembers.map(async (member) => {
        const rawPassword = randomBytes(48).toString('base64url');
        const rawToken = randomBytes(32).toString('base64url');
        return {
          ...member,
          passwordHash: await bcrypt.hash(rawPassword, PASSWORD_SALT_ROUNDS),
          rawToken,
          tokenHash: this.hashToken(rawToken),
        };
      }),
    );
  }

  private async assertEmailsAvailable(members: PreparedMember[]): Promise<void> {
    const emails = members.map((member) => member.email);
    const existingUsers = await this.prisma.user.findMany({
      where: { email: { in: emails } },
      select: { email: true },
    });
    if (existingUsers.length > 0) {
      throw new ConflictException(
        `Adresse e-mail déjà utilisée : ${existingUsers[0]?.email}`,
      );
    }
  }

  private async deliverInvitations(
    companyName: string,
    invitations: Array<{
      member: PreparedMember;
      user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: TenantRole;
      };
      invitation: { id: string; expiresAt: Date };
    }>,
  ) {
    return Promise.all(
      invitations.map(({ member, user, invitation }) =>
        this.deliverOneInvitation(
          companyName,
          user,
          invitation.id,
          invitation.expiresAt,
          member.rawToken,
        ),
      ),
    );
  }

  private async deliverOneInvitation(
    companyName: string,
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: TenantRole;
    },
    invitationId: string,
    expiresAt: Date,
    rawToken: string,
  ) {
    let delivery: Awaited<
      ReturnType<PlatformInvitationEmailService['sendInvitation']>
    >;
    try {
      delivery = await this.invitationEmail.sendInvitation({
        email: user.email,
        firstName: user.firstName,
        companyName,
        role: user.role,
        token: rawToken,
      });
    } catch {
      await this.prisma.userInvitation.update({
        where: { id: invitationId },
        data: { deliveryStatus: 'FAILED' },
      });
      return {
        id: invitationId,
        userId: user.id,
        email: user.email,
        role: user.role,
        expiresAt,
        deliveryStatus: 'FAILED' as const,
        message: 'Envoi échoué. Vous pouvez renvoyer cette invitation.',
      };
    }

    await this.prisma.userInvitation.update({
      where: { id: invitationId },
      data: {
        deliveryStatus: delivery.status,
        emailSentAt: delivery.status === 'SENT' ? delivery.emailSentAt : null,
      },
    });
    return {
      id: invitationId,
      userId: user.id,
      email: user.email,
      role: user.role,
      expiresAt,
      deliveryStatus: delivery.status,
      ...(delivery.status === 'MANUAL'
        ? { activationUrl: delivery.activationUrl }
        : {}),
    };
  }

  private invitationExpiry(): Date {
    return new Date(Date.now() + INVITATION_LIFETIME_HOURS * 60 * 60 * 1000);
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private nullableTrimmed(value: string | undefined): string | null {
    return value?.trim() || null;
  }
}
