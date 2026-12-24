import { z } from "zod";
import { api } from "@/services/api";

export const CompanyAccountSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  role: z.enum(["PATRON", "COMPTABLE", "CONDUCTEUR"]),
  createdAt: z.string(),
  status: z.enum(["ACTIVE", "INVITATION_PENDING", "INACTIVE"]),
});

export type CompanyAccount = z.infer<typeof CompanyAccountSchema>;

export const usersService = {
  findCompanyAccounts: async (): Promise<CompanyAccount[]> => {
    const { data } = await api.get("/users/accounts");
    return z.array(CompanyAccountSchema).parse(data);
  },
};
