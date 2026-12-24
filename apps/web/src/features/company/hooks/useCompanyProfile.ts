import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { companyService } from "@/features/company/services/company.service";
import type { UpdateCompanyProfileDto } from "@/features/company/schemas";

export const companyKeys = {
  profile: (companyId?: string) =>
    ["company", "profile", companyId ?? "current"] as const,
  plan: () => ["company", "plan"] as const,
};

export function useCompanyPlan() {
  return useQuery({
    queryKey: companyKeys.plan(),
    queryFn: companyService.getPlan,
  });
}

export function useCompanyProfile(companyId?: string) {
  return useQuery({
    queryKey: companyKeys.profile(companyId),
    queryFn: companyService.getProfile,
    enabled: Boolean(companyId),
  });
}

export function useUpdateCompanyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      dto,
    }: {
      companyId: string;
      dto: UpdateCompanyProfileDto;
    }) => companyService.updateProfile(dto),
    onSuccess: (_profile, { companyId }) =>
      queryClient.invalidateQueries({
        queryKey: companyKeys.profile(companyId),
      }),
  });
}
