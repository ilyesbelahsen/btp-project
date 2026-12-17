import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fournisseurService } from "@/features/fournisseur/services/fournisseur.service";
import type {
  CreateFournisseurDocumentDto,
  CreateFournisseurDto,
  FournisseurType,
} from "@/features/fournisseur/types";

export const fournisseurKeys = {
  all: ["fournisseurs"] as const,
  byType: (type: FournisseurType) => [...fournisseurKeys.all, type] as const,
  detail: (id: string) => [...fournisseurKeys.all, "detail", id] as const,
};

export function useFournisseurs(type: FournisseurType) {
  return useQuery({
    queryKey: fournisseurKeys.byType(type),
    queryFn: () => fournisseurService.findByType(type),
  });
}

export function useFournisseur(id: string) {
  return useQuery({
    queryKey: fournisseurKeys.detail(id),
    queryFn: () => fournisseurService.findOne(id),
    enabled: !!id,
  });
}

export function useCreateFournisseur() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateFournisseurDto) => fournisseurService.create(dto),
    onSuccess: (_fournisseur, { type }) =>
      queryClient.invalidateQueries({
        queryKey: fournisseurKeys.byType(type),
      }),
  });
}

export function useUploadFournisseurDocument(fournisseurId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateFournisseurDocumentDto) =>
      fournisseurService.uploadDocument(fournisseurId, dto),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: fournisseurKeys.detail(fournisseurId),
      }),
  });
}
