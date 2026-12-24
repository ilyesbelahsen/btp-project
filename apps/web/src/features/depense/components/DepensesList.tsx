import { Receipt } from "lucide-react";
import { DepenseRow } from "@/features/depense/components/DepenseRow";
import type { Depense } from "@/features/depense/types";
import { NoteFraisRow } from "@/features/note-frais/components/NoteFraisRow";
import type { NoteFrais } from "@/features/note-frais/types";

export function DepensesList({
  chantierId,
  depenses,
  notesFrais,
  isLoading,
  isError,
  isNotesLoading,
  isNotesError,
  canEditPayment,
}: {
  chantierId: string;
  depenses: Depense[] | undefined;
  notesFrais: NoteFrais[] | undefined;
  isLoading: boolean;
  isError: boolean;
  isNotesLoading: boolean;
  isNotesError: boolean;
  canEditPayment: boolean;
}) {
  return (
    <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between border-b border-[#DEDED6] pb-3">
        <div>
          <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
            Dépenses enregistrées
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Achats et règlements du chantier
          </p>
        </div>
        {depenses && notesFrais && (
          <span className="font-mono text-[10px] tracking-[0.05em] text-[#74766E]">
            {depenses.length + notesFrais.length} élément
            {depenses.length + notesFrais.length > 1 ? "s" : ""}
          </span>
        )}
      </div>
      <div className="space-y-3">
        {isLoading &&
          [...Array(3)].map((_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-lg border border-[#DEDED6] bg-[#F6F5F1]"
            />
          ))}
        {isError && (
          <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
            Erreur lors du chargement des dépenses.
          </p>
        )}
        {!isLoading && !isError && depenses?.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-[#DEDED6] bg-[#F6F5F1] p-10 text-center">
            <div className="rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
              <Receipt className="h-7 w-7" />
            </div>
            <p className="text-sm text-[#74766E]">
              Aucune dépense directe enregistrée pour ce chantier.
            </p>
          </div>
        )}
        {depenses?.map((depense) => (
          <DepenseRow
            key={depense.id}
            depense={depense}
            chantierId={chantierId}
            canEditPayment={canEditPayment}
          />
        ))}
        <div className="border-t border-[#DEDED6] pt-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-[#252823]">Notes de frais</h3>
              <p className="mt-1 text-xs text-[#74766E]">
                Déclarations rattachées à ce chantier
              </p>
            </div>
            {notesFrais && (
              <span className="font-mono text-[10px] text-[#74766E]">
                {notesFrais.length}
              </span>
            )}
          </div>
          {isNotesError && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700"
            >
              Impossible de charger les notes de frais du chantier.
            </p>
          )}
          {isNotesLoading &&
            [...Array(2)].map((_, index) => (
              <div
                key={index}
                className="mb-3 h-24 animate-pulse rounded-lg border border-[#DEDED6] bg-[#F6F5F1]"
              />
            ))}
          {!isNotesLoading && !isNotesError && notesFrais?.length === 0 && (
            <p className="rounded-lg border border-dashed border-[#DEDED6] bg-[#F6F5F1] p-5 text-center text-sm text-[#74766E]">
              Aucune note de frais rattachée à ce chantier.
            </p>
          )}
          {notesFrais?.map((noteFrais) => (
            <div key={noteFrais.id} className="mb-3 last:mb-0">
              <NoteFraisRow
                noteFrais={noteFrais}
                canValidate={false}
                readOnly
                showChantierName={false}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
