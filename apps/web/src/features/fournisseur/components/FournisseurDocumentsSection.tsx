import { FileUp } from "lucide-react";
import { FournisseurDocumentRow } from "@/features/fournisseur/components/FournisseurDocumentRow";
import { FournisseurDocumentUploadForm } from "@/features/fournisseur/components/FournisseurDocumentUploadForm";
import type { Fournisseur } from "@/features/fournisseur/types";

export function FournisseurDocumentsSection({
  fournisseur,
  canManage,
  inDialog,
}: {
  fournisseur: Fournisseur;
  canManage: boolean;
  inDialog: boolean;
}) {
  if (fournisseur.type !== "SOUS_TRAITANCE") return null;

  return (
    <section
      className={
        inDialog
          ? "rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5"
          : "rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={
            inDialog
              ? "rounded-md bg-[#F5EDE7] p-2 text-[#D86E3B]"
              : "rounded-lg bg-orange-50 p-2 text-orange-700"
          }
        >
          <FileUp aria-hidden="true" className="size-5" />
        </div>
        <div>
          <h2
            className={
              inDialog
                ? "font-semibold text-[#252823]"
                : "font-semibold text-stone-900"
            }
          >
            Documents administratifs
          </h2>
          <p
            className={`mt-1 text-sm ${
              inDialog ? "text-[#74766E]" : "text-stone-500"
            }`}
          >
            Ajoutez les justificatifs URSSAF, d’assurance responsabilité civile
            ou tout autre document utile.
          </p>
        </div>
      </div>
      <FournisseurDocumentUploadForm
        fournisseurId={fournisseur.id}
        inDialog={inDialog}
      />
      <ul
        className={
          inDialog
            ? "mt-5 divide-y divide-[#DEDED6] border-t border-[#DEDED6]"
            : "mt-5 divide-y divide-stone-100 border-t border-stone-200"
        }
      >
        {fournisseur.documents?.map((document) => (
          <FournisseurDocumentRow
            key={document.id}
            document={document}
            fournisseurId={fournisseur.id}
            canManage={canManage}
            inDialog={inDialog}
          />
        ))}
        {!fournisseur.documents?.length && (
          <li
            className={`py-4 text-sm ${
              inDialog ? "text-[#74766E]" : "text-stone-500"
            }`}
          >
            Aucun justificatif enregistré.
          </li>
        )}
      </ul>
    </section>
  );
}
