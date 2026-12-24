"use client";

import {
  formatElapsedTime,
  getUploadCompleteLabel,
} from "@/features/document-import/utils";

export function DocumentImportProgress({
  fileNames,
  uploadProgress,
  elapsedMs,
}: {
  fileNames: string[];
  uploadProgress: number | null;
  elapsedMs: number;
}) {
  return (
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
  );
}
