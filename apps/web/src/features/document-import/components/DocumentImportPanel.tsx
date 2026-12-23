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
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

type DocumentImportPanelProps = {
  context: DocumentImportContext;
  chantierId?: string;
  allowMultiple?: boolean;
  importId: string | null;
  onAnalyzed: (
    documentImport: DocumentImport & { draft: DocumentImportDraft },
  ) => void;
  onAbandoned: () => void;
};

function getErrorMessage(error: unknown) {
  if (typeof error !== "object" || error === null || !("response" in error)) {
    return "L’analyse a échoué. Vous pouvez saisir les informations manuellement.";
  }
  const response = error.response;
  if (
    typeof response !== "object" ||
    response === null ||
    !("data" in response)
  ) {
    return "L’analyse a échoué. Vous pouvez saisir les informations manuellement.";
  }
  const body = response.data;
  const message =
    typeof body === "object" && body !== null && "message" in body
      ? body.message
      : undefined;
  return Array.isArray(message)
    ? message.join(", ")
    : typeof message === "string"
      ? message
      : "L’analyse a échoué. Vous pouvez saisir les informations manuellement.";
}

function formatElapsedTime(milliseconds: number) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [
    hours > 0 ? `${hours} h` : null,
    minutes > 0 ? `${minutes} min` : null,
    `${seconds} s`,
  ]
    .filter(Boolean)
    .join(" ");
}

function getUploadCompleteLabel(fileCount: number) {
  return fileCount > 1
    ? `${fileCount} documents envoyés — analyse et synchronisation en cours`
    : "Document envoyé — analyse IA en cours";
}

export function DocumentImportPanel({
  context,
  chantierId,
  allowMultiple = false,
  importId,
  onAnalyzed,
  onAbandoned,
}: DocumentImportPanelProps) {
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
      setLocalError(
        "La taille totale des documents ne doit pas dépasser 50 Mo.",
      );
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

  return (
    <section className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div>
        <h3 className="text-sm font-semibold text-stone-900">
          Préremplir depuis des documents
        </h3>
        <p className="mt-1 text-xs text-stone-600">
          {allowMultiple
            ? "Sélectionnez jusqu’à 5 PDF ou fichiers Excel .xlsx, 10 Mo par fichier et 50 Mo au total. Chaque document est analysé puis rapproché des autres ; vérifiez les doublons et contradictions avant confirmation."
            : "PDF ou Excel .xlsx, 10 Mo maximum et 1 000 lignes par feuille. Les propositions restent un brouillon à vérifier."}
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple={allowMultiple}
        accept=".pdf,.xlsx,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        className="sr-only"
        aria-label={
          allowMultiple
            ? "Choisir plusieurs fichiers PDF ou Excel"
            : "Choisir un fichier PDF ou Excel"
        }
        disabled={Boolean(importId) || isImportPending}
        onChange={(event) => {
          void handleFiles(Array.from(event.currentTarget.files ?? []));
          event.currentTarget.value = "";
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="default"
          className="ai-document-button h-11 gap-2 px-4 text-white shadow-md"
          disabled={Boolean(importId) || isImportPending}
          onClick={() => inputRef.current?.click()}
        >
          <Sparkles aria-hidden="true" className="size-4" />
          <span>
            {isImportPending
              ? "Analyse en cours…"
              : allowMultiple
                ? "Choisir des documents"
                : "Choisir un document"}
          </span>
          <span className="ai-document-button__badge">IA</span>
        </Button>
        {fileNames.length > 0 && (
          <span className="max-w-full truncate text-xs text-stone-600">
            {fileNames.join(", ")}
          </span>
        )}
      </div>
      {localError && (
        <p role="alert" className="text-sm text-destructive">
          {localError}
        </p>
      )}
      {isImportError && (
        <div role="alert" className="space-y-1 text-sm text-destructive">
          <p>{getErrorMessage(importError)}</p>
          {elapsedMs > 0 && <p>Échec après {formatElapsedTime(elapsedMs)}.</p>}
        </div>
      )}
      {isImportPending && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-md border border-blue-200 bg-blue-50 px-3 py-3 text-sm text-blue-950"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 animate-spin rounded-full border-2 border-blue-700 border-r-transparent"
          />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="font-medium">
              {uploadProgress !== null && uploadProgress >= 100
                ? getUploadCompleteLabel(fileNames.length)
                : fileNames.length > 1
                  ? `Envoi de ${fileNames.length} documents`
                  : "Envoi du document"}
            </p>
            {uploadProgress !== null && uploadProgress < 100 && (
              <div
                role="progressbar"
                aria-label="Envoi du fichier"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={uploadProgress}
                className="h-1.5 overflow-hidden rounded-full bg-blue-200"
              >
                <div
                  className="h-full rounded-full bg-blue-700 transition-[width]"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
            <p className="text-xs text-blue-900">
              {uploadProgress !== null && uploadProgress >= 100
                ? fileNames.length > 1
                  ? "L’IA analyse chaque document, puis rapproche les informations et signale les conflits. La progression détaillée n’est pas disponible pendant cette étape."
                  : fileNames[0]?.toLowerCase().endsWith(".pdf")
                    ? "L’IA lit les pages du PDF puis structure le brouillon. La progression détaillée n’est pas disponible pendant cette étape."
                    : "L’IA analyse le tableau et prépare le brouillon. La progression détaillée n’est pas disponible pendant cette étape."
                : uploadProgress === null
                  ? "Transmission du fichier au service d’analyse…"
                  : `Transmission du fichier : ${uploadProgress} %`}
            </p>
            <p className="text-xs font-medium text-blue-900">
              Temps écoulé : {formatElapsedTime(elapsedMs)}
            </p>
          </div>
        </div>
      )}
      {importId && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2">
          <p className="text-sm text-emerald-900">
            {fileNames.length > 1
              ? "Documents analysés et synchronisés. Vérifiez et corrigez chaque proposition avant l’enregistrement."
              : "Document analysé. Vérifiez et corrigez chaque proposition avant l’enregistrement."}
            {elapsedMs > 0 && (
              <span className="ml-1">
                Analyse terminée en {formatElapsedTime(elapsedMs)}.
              </span>
            )}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={abandonImport.isPending}
            onClick={() => void handleAbandon()}
          >
            {abandonImport.isPending ? "Suppression…" : "Abandonner l’import"}
          </Button>
        </div>
      )}
      {abandonImport.isError && (
        <p role="alert" className="text-sm text-destructive">
          Impossible de supprimer le document temporaire.
        </p>
      )}
    </section>
  );
}
