import { useQuery } from "@tanstack/react-query";
import {
  reportingService,
  type ReportingPeriode,
} from "@/features/rapport/reporting.service";

export const reportingKeys = {
  all: ["rapport", "global", "encaissements-v2"] as const,
  detail: (periode: ReportingPeriode) =>
    [...reportingKeys.all, periode] as const,
};

export function useReporting(periode: ReportingPeriode) {
  return useQuery({
    queryKey: reportingKeys.detail(periode),
    queryFn: () => reportingService.get(periode),
  });
}
