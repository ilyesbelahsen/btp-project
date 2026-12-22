import { useMutation, useQueryClient } from "@tanstack/react-query";
import { documentImportService } from "@/features/document-import/services/document-import.service";
import type {
  DocumentImportConfirmation,
  DocumentImportContext,
} from "@/features/document-import/schemas";

export function useCreateDocumentImport(
  context: DocumentImportContext,
  chantierId?: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      file,
      onUploadProgress,
    }: {
      file: File;
      onUploadProgress: (progressPercent: number) => void;
    }) =>
      documentImportService.create(context, file, chantierId, onUploadProgress),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["document-ai-usage", "current-company"],
      });
    },
  });
}

export function useCreateDocumentImportBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      files,
      onUploadProgress,
    }: {
      files: File[];
      onUploadProgress: (progressPercent: number) => void;
    }) => documentImportService.createBatch(files, onUploadProgress),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["document-ai-usage", "current-company"],
      });
    },
  });
}

export function useConfirmDocumentImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      importId,
      confirmation,
    }: {
      importId: string;
      confirmation: DocumentImportConfirmation;
    }) => documentImportService.confirm(importId, confirmation),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["chantiers"] });
      void queryClient.invalidateQueries({ queryKey: ["depenses"] });
      void queryClient.invalidateQueries({ queryKey: ["rapport"] });
    },
  });
}

export function useAbandonDocumentImport() {
  return useMutation({
    mutationFn: (importId: string) => documentImportService.abandon(importId),
  });
}
