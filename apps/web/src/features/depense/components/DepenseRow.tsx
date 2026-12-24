"use client";

import {
  DEPENSE_CATEGORIE_LABELS,
  type Depense,
} from "@/features/depense/types";
import { formatDate, formatEur } from "@/features/depense/components/formatters";
import { DepensePaymentEditor } from "@/features/depense/components/DepensePaymentEditor";

export function DepenseRow({
  depense,
  chantierId,
  canEditPayment,
}: {
  depense: Depense;
  chantierId: string;
  canEditPayment: boolean;
}) {
  const paymentStatusClass =
    depense.statutPaiement === "PAYEE"
      ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border border-amber-200 bg-amber-50 text-amber-800";

  return (
    <div
      id={`depense-${depense.id}`}
      className="scroll-mt-24 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4 py-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="rounded-sm bg-[#EAE9E3] px-1.5 py-0.5 text-xs font-medium text-[#41443D]">
              {DEPENSE_CATEGORIE_LABELS[depense.categorie]}
            </span>
            {depense.tacheLibelle && (
              <span className="truncate rounded-sm bg-[#F5EDE7] px-1.5 py-0.5 text-xs font-medium text-[#41443D]">
                {depense.tacheLibelle}
              </span>
            )}
            {depense.fournisseur && (
              <span className="truncate text-xs text-[#74766E]">
                {depense.fournisseur}
              </span>
            )}
            <span className="text-xs text-[#74766E]">
              {formatDate(depense.date)}
            </span>
            <span
              className={`rounded-[4px] px-2 py-0.5 text-xs font-semibold ${paymentStatusClass}`}
              aria-live="polite"
            >
              {depense.statutPaiement === "PAYEE" ? "Payée" : "Non payée"}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm font-semibold tabular-nums text-[#252823]">
            {formatEur(depense.montant)}
          </span>
        </div>
      </div>
      <DepensePaymentEditor
        key={`${depense.statutPaiement}-${depense.datePaiement ?? ""}`}
        depense={depense}
        chantierId={chantierId}
        canEdit={canEditPayment}
      />
    </div>
  );
}
