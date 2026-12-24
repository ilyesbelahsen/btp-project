import { useQuery } from "@tanstack/react-query";
import { usersService } from "@/features/users/users.service";

export const companyAccountsKeys = {
  list: (companyId?: string) =>
    ["users", "company-accounts", companyId ?? "current"] as const,
};

export function useCompanyAccounts(companyId?: string) {
  return useQuery({
    queryKey: companyAccountsKeys.list(companyId),
    queryFn: usersService.findCompanyAccounts,
    enabled: Boolean(companyId),
  });
}
