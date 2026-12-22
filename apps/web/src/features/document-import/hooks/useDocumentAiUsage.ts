import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth.store";
import { documentAiUsageService } from "@/features/document-import/services/document-ai-usage.service";

export function useDocumentAiUsage() {
  const role = useAuthStore((state) => state.user?.role);

  return useQuery({
    queryKey: ["document-ai-usage", "current-company"],
    queryFn: documentAiUsageService.getCurrent,
    enabled: role === "PATRON",
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}
