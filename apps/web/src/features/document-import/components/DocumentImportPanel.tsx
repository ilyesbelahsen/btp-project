"use client";

import { Button } from "@/components/ui/button";
import { DocumentImportPicker } from "@/features/document-import/components/DocumentImportPicker";
import { DocumentImportProgress } from "@/features/document-import/components/DocumentImportProgress";
import { useDocumentImportPanel } from "@/features/document-import/hooks/useDocumentImportPanel";
import type {
  DocumentImport,
  DocumentImportContext,
  DocumentImportDraft,
} from "@/features/document-import/schemas";
import { formatElapsedTime } from "@/features/document-import/utils";
import { getApiErrorMessage } from "@/lib/api-error";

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

export function DocumentImportPanel({
  context,
  chantierId,
  allowMultiple = false,
  importId,
  onAnalyzed,
  onAbandoned,
}: DocumentImportPanelProps) {
  const form = useDocumentImportPanel({
    context,
    chantierId,
    allowMultiple,
    importId,
    onAnalyzed,
    onAbandoned,
  });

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
      <DocumentImportPicker
        inputRef={form.inputRef}
        allowMultiple={allowMultiple}
        disabled={Boolean(importId) || form.isImportPending}
        isPending={form.isImportPending}
        fileNames={form.fileNames}
        onFiles={(files) => void form.handleFiles(files)}
      />
      {form.localError && (
        <p role="alert" className="text-sm text-destructive">
          {form.localError}
        </p>
      )}
      {form.isImportError && (
        <div role="alert" className="space-y-1 text-sm text-destructive">
          <p>
            {getApiErrorMessage(
              form.importError,
              "L’analyse a échoué. Vous pouvez saisir les informations manuellement.",
            )}
          </p>
          {form.elapsedMs > 0 && (
            <p>Échec après {formatElapsedTime(form.elapsedMs)}.</p>
          )}
        </div>
      )}
      {form.isImportPending && (
        <DocumentImportProgress
          fileNames={form.fileNames}
          uploadProgress={form.uploadProgress}
          elapsedMs={form.elapsedMs}
        />
      )}
      {importId && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2">
          <p className="text-sm text-emerald-900">
            {form.fileNames.length > 1
              ? "Documents analysés et synchronisés. Vérifiez et corrigez chaque proposition avant l’enregistrement."
              : "Document analysé. Vérifiez et corrigez chaque proposition avant l’enregistrement."}
            {form.elapsedMs > 0 && (
              <span className="ml-1">
                Analyse terminée en {formatElapsedTime(form.elapsedMs)}.
              </span>
            )}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={form.abandonImport.isPending}
            onClick={() => void form.handleAbandon()}
          >
            {form.abandonImport.isPending
              ? "Suppression…"
              : "Abandonner l’import"}
          </Button>
        </div>
      )}
      {form.abandonImport.isError && (
        <p role="alert" className="text-sm text-destructive">
          Impossible de supprimer le document temporaire.
        </p>
      )}
    </section>
  );
}
