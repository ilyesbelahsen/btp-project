import { z } from 'zod';
import { PlanSchema } from '../plans/types';
export { PlanSchema } from '../plans/types';
export type { SubscriptionPlan } from '../plans/types';

export const SubscriptionSchema = z.object({
  id: z.string(),
  offerName: z.string(),
  planId: z.string().nullable().optional(),
  contractReference: z.string().nullable(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'EXPIRED', 'CANCELLED']),
  startsAt: z.string(),
  endsAt: z.string().nullable(),
  createdAt: z.string().optional(),
});

const CompanyPlanSchema = PlanSchema.extend({
  isLegacy: z.boolean(),
});

export const InvitationSchema = z.object({
  id: z.string(),
  expiresAt: z.string(),
  acceptedAt: z.string().nullable(),
  deliveryStatus: z.enum(['PENDING', 'SENT', 'FAILED', 'MANUAL']),
  emailSentAt: z.string().nullable(),
});

export const CompanyMemberSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  role: z.enum(['PATRON', 'COMPTABLE', 'CONDUCTEUR', 'OUVRIER', 'ADMIN']),
  isActive: z.boolean(),
  createdAt: z.string(),
  invitation: InvitationSchema.nullable(),
});

export const CompanySummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  legalName: z.string().nullable(),
  siret: z.string().nullable(),
  city: z.string().nullable(),
  createdAt: z.string(),
  plan: CompanyPlanSchema,
  subscriptions: z.array(SubscriptionSchema),
  memberCount: z.number(),
  activeMemberCount: z.number(),
});

export const CompanyDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  legalName: z.string().nullable(),
  siret: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  postalCode: z.string().nullable(),
  city: z.string().nullable(),
  createdAt: z.string(),
  plan: CompanyPlanSchema,
  subscriptions: z.array(SubscriptionSchema),
  users: z.array(CompanyMemberSchema),
});

export const OverviewSchema = z.object({
  companyCount: z.number(),
  activeContractCount: z.number(),
  activeMemberCount: z.number(),
  pendingInvitationCount: z.number(),
});

export const ProvisioningResultSchema = z.object({
  company: z.object({ id: z.string(), name: z.string() }),
  subscription: SubscriptionSchema,
  invitations: z.array(
    z.object({
      id: z.string(),
      userId: z.string(),
      email: z.string(),
      role: z.enum(['PATRON', 'COMPTABLE', 'CONDUCTEUR', 'OUVRIER']),
      expiresAt: z.string(),
      deliveryStatus: z.enum(['SENT', 'FAILED', 'MANUAL']),
      message: z.string().optional(),
      activationUrl: z.string().url().optional(),
    }),
  ),
});

export type CompanySummary = z.infer<typeof CompanySummarySchema>;
export type CompanyDetail = z.infer<typeof CompanyDetailSchema>;
export type CompanyMember = z.infer<typeof CompanyMemberSchema>;
export type Overview = z.infer<typeof OverviewSchema>;
export type ProvisioningResult = z.infer<typeof ProvisioningResultSchema>;
export type CompanyPlan = z.infer<typeof CompanyPlanSchema>;
export type TenantRole = 'PATRON' | 'COMPTABLE' | 'CONDUCTEUR' | 'OUVRIER';

export const InviteMemberSchema = z.object({
  firstName: z.string().trim().min(1, 'Le prénom est requis.'),
  lastName: z.string().trim().min(1, 'Le nom est requis.'),
  email: z.string().trim().email('Adresse e-mail invalide.'),
  role: z.enum(['PATRON', 'COMPTABLE', 'CONDUCTEUR', 'OUVRIER']),
});
export type InviteMemberInput = z.infer<typeof InviteMemberSchema>;

export const CreateCompanySchema = z
  .object({
    company: z.object({
      name: z.string().trim().min(2, 'Le nom de l’entreprise est requis.'),
      legalName: z.string().trim().optional(),
      siret: z.string().trim().max(14).optional(),
      address: z.string().trim().optional(),
      postalCode: z.string().trim().max(10).optional(),
      city: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      email: z.string().trim().email('Adresse e-mail invalide.').optional().or(z.literal('')),
    }),
    offer: z.object({
      planId: z.string().min(2, 'Sélectionnez un forfait.'),
      contractReference: z.string().trim().optional(),
      startsAt: z.string().min(1, 'La date de début est requise.'),
      endsAt: z.string().optional(),
    }),
    members: z.array(InviteMemberSchema).min(1),
  })
  .superRefine((data, context) => {
    if (!data.members.some((member) => member.role === 'PATRON')) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: 'Ajoutez au moins un patron à l’équipe initiale.',
      });
    }
    const memberEmails = data.members.map((member) => member.email.toLowerCase());
    if (new Set(memberEmails).size !== memberEmails.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['members'],
        message: 'Chaque membre doit avoir une adresse e-mail différente.',
      });
    }
    if (
      data.offer.endsAt &&
      new Date(data.offer.endsAt) <= new Date(data.offer.startsAt)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['offer', 'endsAt'],
        message: 'La fin du contrat doit être postérieure à son début.',
      });
    }
  });

export type CreateCompanyInput = z.infer<typeof CreateCompanySchema>;
