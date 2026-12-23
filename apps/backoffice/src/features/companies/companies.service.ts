import { apiRequest } from '../../services/api';
import {
  CompanyDetailSchema,
  CompanySummarySchema,
  OverviewSchema,
  ProvisioningResultSchema,
  type CompanyDetail,
  type CompanyMember,
  type CompanySummary,
  type CreateCompanyInput,
  type InviteMemberInput,
  type Overview,
  type TenantRole,
} from './types';

export const companiesService = {
  async getOverview(): Promise<Overview> {
    return OverviewSchema.parse(await apiRequest('/platform/overview'));
  },

  async findCompanies(search = ''): Promise<CompanySummary[]> {
    const query = search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : '';
    const result = await apiRequest(`/platform/companies${query}`);
    return CompanySummarySchema.array().parse(result);
  },

  async findCompany(id: string): Promise<CompanyDetail> {
    return CompanyDetailSchema.parse(
      await apiRequest(`/platform/companies/${encodeURIComponent(id)}`),
    );
  },

  async createCompany(input: CreateCompanyInput) {
    const result = await apiRequest('/platform/companies', {
      method: 'POST',
      body: input,
    });
    return ProvisioningResultSchema.parse(result);
  },

  async inviteMembers(
    companyId: string,
    members: InviteMemberInput[],
  ) {
    const result = await apiRequest(
      `/platform/companies/${encodeURIComponent(companyId)}/invitations`,
      { method: 'POST', body: { members } },
    );
    return InvitationResultsSchema.parse(result);
  },

  async resendInvitation(invitationId: string) {
    const result = await apiRequest(
      `/platform/invitations/${encodeURIComponent(invitationId)}/resend`,
      { method: 'POST' },
    );
    return zInvitationResult.parse(result);
  },

  async setMemberStatus(userId: string, isActive: boolean) {
    await apiRequest(`/platform/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: { isActive },
    });
  },
};

const invitationResultSchema = ProvisioningResultSchema.shape.invitations.element;
const zInvitationResult = invitationResultSchema;
const InvitationResultsSchema = ProvisioningResultSchema.pick({
  invitations: true,
});

export type ProvisionedInvite = {
  id: string;
  userId: string;
  email: string;
  role: TenantRole;
  expiresAt: string;
  deliveryStatus: 'SENT' | 'FAILED' | 'MANUAL';
  message?: string;
  activationUrl?: string;
};

export type { CompanyDetail, CompanyMember, CompanySummary };
