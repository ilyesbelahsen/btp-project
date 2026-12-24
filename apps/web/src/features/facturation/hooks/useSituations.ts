import { useMutation, useQueryClient } from "@tanstack/react-query";
import { facturationService } from "@/features/facturation/services/facturation.service";
import { reportingKeys } from "@/features/rapport/reporting.hooks";
import { situationKeys } from "@/features/facturation/situation-query-keys";

export { situationKeys } from "@/features/facturation/situation-query-keys";
export {
  useFacture,
  useRetourGarantie,
  useSituations,
} from "@/features/facturation/hooks/useSituationQueries";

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
