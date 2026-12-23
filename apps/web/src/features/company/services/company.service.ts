import { api } from "@/services/api";
import { CompanyProfileSchema } from "@/features/company/schemas";
import type { UpdateCompanyProfileDto } from "@/features/company/schemas";

export const companyService = {
  getProfile: async () => {
    const { data } = await api.get("/company/me");
    return CompanyProfileSchema.parse(data);
  },

  updateProfile: async (dto: UpdateCompanyProfileDto) => {
    const { data } = await api.patch("/company/me", dto);
    return CompanyProfileSchema.parse(data);
  },
};
