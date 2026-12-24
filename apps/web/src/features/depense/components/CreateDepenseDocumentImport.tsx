"use client";

import { DocumentDraftStatus } from "@/features/document-import/components/DocumentDraftIndicator";
import { DocumentImportPanel } from "@/features/document-import/components/DocumentImportPanel";
import type {
  DocumentImport,
  DocumentImportDraft,
} from "@/features/document-import/schemas";

export function CreateDepenseDocumentImport({
  chantierId,
  importId,
  importDraft,
  onAnalyzed,
  onAbandoned,
}: {
  chantierId: string;
  importId: string | null;
  importDraft: DocumentImportDraft | null;
  onAnalyzed: (
    documentImport: DocumentImport & { draft: DocumentImportDraft },
  ) => void;
  onAbandoned: () => void;
}) {
  return (
    <div className="mb-4 space-y-3">
      <DocumentImportPanel
        context="DEPENSE"
        chantierId={chantierId}
        importId={importId}
        onAnalyzed={onAnalyzed}
        onAbandoned={onAbandoned}
      />
      {importDraft?.context === "DEPENSE" && (
        <div className="space-y-2 rounded-md border border-[#DEDED6] bg-[#F6F5F1] p-3 text-xs">
          <p className="font-medium text-[#252823]">
            Vérifiez les données de facture avant l’enregistrement.
          </p>
          <div className="grid gap-1 sm:grid-cols-2">
            {(
              [
                ["Date", importDraft.depense.date],
                ["Montant HT", importDraft.depense.montantHT],
                ["Type de montant", importDraft.depense.montantType],
                ["Description", importDraft.depense.description],
                ["Fournisseur", importDraft.depense.fournisseur],
                ["Catégorie", importDraft.depense.categorie],
              ] as const
            ).map(([fieldName, field]) => (
              <div
                key={fieldName}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-[#41443D]">{fieldName}</span>
                <DocumentDraftStatus state={field.state} />
              </div>
            ))}
          </div>
          {importDraft.depense.montantType.value === "TTC" && (
            <p className="font-medium text-amber-800">
              Le document indique un montant TTC. Aucun montant HT n’a été
              calculé ; saisissez le montant HT manuellement.
            </p>
          )}
          {importDraft.depense.fournisseur.value && (
            <p className="text-[#41443D]">
              Fournisseur détecté :{" "}
              <strong>{importDraft.depense.fournisseur.value}</strong>.
              Choisissez le fournisseur enregistré dans votre entreprise
              ci-dessous.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
