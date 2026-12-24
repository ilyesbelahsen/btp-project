"use client";

import { useEffect, useRef, useState } from "react";
import {
  useAbandonDocumentImport,
  useCreateDocumentImport,
  useCreateDocumentImportBatch,
} from "@/features/document-import/hooks/useDocumentImports";
import type {
  DocumentImport,
  DocumentImportContext,
  DocumentImportDraft,
} from "@/features/document-import/schemas";

export function useDocumentImportPanel({
  context,
  chantierId,
  allowMultiple,
  importId,
  onAnalyzed,
  onAbandoned,
}: {
  context: DocumentImportContext;
  chantierId?: string;
  allowMultiple: boolean;
  importId: string | null;
  onAnalyzed: (
    documentImport: DocumentImport & { draft: DocumentImportDraft },
  ) => void;
  onAbandoned: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const [analysisStartedAt, setAnalysisStartedAt] = useState<number | null>(
    null,
  );
  const [elapsedMs, setElapsedMs] = useState(0);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const createImport = useCreateDocumentImport(context, chantierId);
  const createBatch = useCreateDocumentImportBatch();
  const abandonImport = useAbandonDocumentImport();
  const isImportPending = createImport.isPending || createBatch.isPending;
  const isImportError = createImport.isError || createBatch.isError;
  const importError = createImport.error ?? createBatch.error;

  useEffect(() => {
    if (!isImportPending || analysisStartedAt === null) return;

    const updateElapsedTime = () => {
      setElapsedMs(Date.now() - analysisStartedAt);
    };
    updateElapsedTime();
    const intervalId = window.setInterval(updateElapsedTime, 1000);
    return () => window.clearInterval(intervalId);
  }, [analysisStartedAt, isImportPending]);

  async function handleFiles(files: File[]) {
    if (files.length === 0) return;
    if (files.length > 5) {
      setLocalError("Vous pouvez sélectionner au maximum 5 documents.");
      return;
    }
    if (files.some((file) => file.size > 10 * 1024 * 1024)) {
      setLocalError("Chaque fichier doit faire 10 Mo maximum.");
      return;
    }
    if (
      allowMultiple &&
      files.reduce((total, file) => total + file.size, 0) > 50 * 1024 * 1024
    ) {
      setLocalError("La taille totale des documents ne doit pas dépasser 50 Mo.");
      return;
    }
    setLocalError(null);
    setFileNames(files.map((file) => file.name));
    const startedAt = Date.now();
    setAnalysisStartedAt(startedAt);
    setElapsedMs(0);
    setUploadProgress(null);
    try {
      if (files.length > 1) {
        const documentImport = await createBatch.mutateAsync({
          files,
          onUploadProgress: setUploadProgress,
        });
        onAnalyzed(documentImport);
      } else {
        const file = files[0];
        if (!file) return;
        const documentImport = await createImport.mutateAsync({
          file,
          onUploadProgress: setUploadProgress,
        });
        onAnalyzed(documentImport);
      }
    } catch {
      return;
    } finally {
      setElapsedMs(Date.now() - startedAt);
      setAnalysisStartedAt(null);
    }
  }

  async function handleAbandon() {
    if (!importId) return;
    try {
      await abandonImport.mutateAsync(importId);
      onAbandoned();
      setFileNames([]);
    } catch {
      return;
    }
  }

  return {
    abandonImport,
    elapsedMs,
    fileNames,
    handleAbandon,
    handleFiles,
    importError,
    inputRef,
    isImportError,
    isImportPending,
    localError,
    uploadProgress,
  };
}
