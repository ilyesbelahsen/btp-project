import { useQuery } from "@tanstack/react-query";
import { facturationService } from "@/features/facturation/services/facturation.service";
import { situationKeys } from "@/features/facturation/situation-query-keys";

export function useRetourGarantie(chantierId: string) {
  return useQuery({
    queryKey: situationKeys.retourGarantie(chantierId),
    queryFn: () => facturationService.getRetourGarantie(chantierId),
    enabled: !!chantierId,
  });
}

export function useSituations(chantierId: string) {
  return useQuery({
    queryKey: situationKeys.chantier(chantierId),
    queryFn: () => facturationService.findByChantier(chantierId),
    enabled: !!chantierId,
  });
}

export function useFacture(factureId: string) {
  return useQuery({
    queryKey: situationKeys.facture(factureId),
    queryFn: () => facturationService.findOneFacture(factureId),
    enabled: !!factureId,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
