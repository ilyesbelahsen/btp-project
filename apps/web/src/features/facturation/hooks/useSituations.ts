import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { facturationService } from "@/features/facturation/services/facturation.service";
import { reportingKeys } from "@/features/rapport/reporting.hooks";

export const situationKeys = {
  all: ["facturation", "situations"] as const,
  chantier: (chantierId: string) => [...situationKeys.all, chantierId] as const,
  retourGarantie: (chantierId: string) =>
    ["facturation", "retour-garantie", chantierId] as const,
  facture: (factureId: string) =>
    ["facturation", "facture", factureId] as const,
};

function invalidate(
  queryClient: ReturnType<typeof useQueryClient>,
  chantierId: string,
) {
  void queryClient.invalidateQueries({
    queryKey: situationKeys.chantier(chantierId),
  });
  return queryClient.invalidateQueries({
    queryKey: situationKeys.retourGarantie(chantierId),
  });
}

export function useRetourGarantie(chantierId: string) {
  return useQuery({
    queryKey: situationKeys.retourGarantie(chantierId),
    queryFn: () => facturationService.getRetourGarantie(chantierId),
    enabled: !!chantierId,
  });
}

export function useCreateFactureRetourGarantie(chantierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: { dateEnvoi: string }) =>
      facturationService.createFactureRetourGarantie(chantierId, dto),
    onSuccess: () => {
      void invalidate(queryClient, chantierId);
      void queryClient.invalidateQueries({ queryKey: reportingKeys.all });
    },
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

export function useCreateSituation(chantierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: {
      periode: string;
      lignes: {
        tacheId: string;
        avancementCumule: number;
        commentaire?: string;
      }[];
      commentaire?: string;
    }) => facturationService.create(chantierId, dto),
    onSuccess: () => invalidate(queryClient, chantierId),
  });
}

export function useUpdateSituation(chantierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      situationId,
      dto,
    }: {
      situationId: string;
      dto: {
        lignes: {
          tacheId: string;
          avancementCumule: number;
          commentaire?: string;
        }[];
        commentaire?: string;
      };
    }) => facturationService.update(situationId, dto),
    onSuccess: () => {
      void invalidate(queryClient, chantierId);
      void queryClient.invalidateQueries({ queryKey: reportingKeys.all });
    },
  });
}

export function useSituationAction(chantierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      situationId,
      motif,
    }: {
      action: "submit" | "validate" | "correction";
      situationId: string;
      motif?: string;
    }) => {
      if (action === "submit") return facturationService.submit(situationId);
      if (action === "validate")
        return facturationService.validate(situationId);
      return facturationService.requestCorrection(
        situationId,
        motif ?? "Correction demandée",
      );
    },
    onSuccess: () => invalidate(queryClient, chantierId),
  });
}

export function useFacturationAction(chantierId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      factureId,
      situationId,
      montant,
      date,
      dateEnvoi,
    }: {
      action: "create" | "send" | "payment";
      factureId?: string;
      situationId?: string;
      montant?: number;
      date?: string;
      dateEnvoi?: string;
    }) => {
      if (action === "create")
        return facturationService.createFacture(situationId ?? "", {
          tauxTva: 0,
          retenueGarantie: 0,
        });
      if (action === "send")
        return facturationService.updateFactureStatus(
          factureId ?? "",
          { statut: "ENVOYEE", dateEnvoi },
        );
      return facturationService.addEncaissement(factureId ?? "", {
        montant: montant ?? 0,
        date: date ?? new Date().toISOString(),
      });
    },
    onSuccess: () => invalidate(queryClient, chantierId),
  });
}
