import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { noteFraisService } from "@/features/note-frais/services/note-frais.service";
import type {
  ControleNoteFraisDto,
  CreateNoteFraisDto,
} from "@/features/note-frais/types";

export const noteFraisKeys = {
  all: ["notes-de-frais"] as const,
  list: (chantierId?: string) =>
    [...noteFraisKeys.all, "list", chantierId ?? "tous"] as const,
};

export function useNotesFrais(chantierId?: string) {
  return useQuery({
    queryKey: noteFraisKeys.list(chantierId),
    queryFn: () => noteFraisService.findAll(chantierId),
  });
}

function useRefreshNotesFrais() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: noteFraisKeys.all });
}

export function useCreateNoteFrais() {
  const refresh = useRefreshNotesFrais();
  return useMutation({
    mutationFn: (dto: CreateNoteFraisDto) => noteFraisService.create(dto),
    onSuccess: refresh,
  });
}

export function useControleNoteFrais() {
  const refresh = useRefreshNotesFrais();
  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      dto: ControleNoteFraisDto;
    }) => noteFraisService.controler(id, dto),
    onSuccess: refresh,
  });
}

export function useRembourserNoteFrais() {
  const refresh = useRefreshNotesFrais();
  return useMutation({
    mutationFn: ({
      id,
      dateRemboursement,
    }: {
      id: string;
      dateRemboursement: string;
    }) => noteFraisService.rembourser(id, dateRemboursement),
    onSuccess: refresh,
  });
}
