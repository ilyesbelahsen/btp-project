"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateDepensePaiement } from "@/features/depense/hooks/useDepenses";
import {
  DEPENSE_CATEGORIE_LABELS,
  type Depense,
} from "@/features/depense/types";
import {
  formatDate,
  formatEur,
} from "@/features/depense/components/formatters";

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

function DepensePaymentEditor({
  depense,
  chantierId,
  canEdit,
}: {
  depense: Depense;
  chantierId: string;
  canEdit: boolean;
}) {
  const [paymentDate, setPaymentDate] = useState(
    depense.datePaiement?.slice(0, 10) ?? "",
  );
  const [editingPayment, setEditingPayment] = useState(false);
  const payment = useUpdateDepensePaiement(chantierId);
  const isPaid = depense.statutPaiement === "PAYEE";

  function savePayment() {
    if (!paymentDate) return;
    payment.mutate(
      {
        id: depense.id,
        dto: { statut: "PAYEE", datePaiement: paymentDate },
      },
      {
        onSuccess: () => setEditingPayment(false),
      },
    );
  }

  function markAsUnpaid() {
    payment.mutate(
      {
        id: depense.id,
        dto: { statut: "NON_PAYEE" },
      },
      {
        onSuccess: () => setEditingPayment(false),
      },
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#DEDED6] pt-3">
      {isPaid && (
        <p className="text-xs text-[#74766E]">
          Payée le{" "}
          <span className="font-medium text-[#252823]">
            {depense.datePaiement
              ? formatDate(depense.datePaiement)
              : "date non renseignée"}
          </span>
        </p>
      )}
      {!isPaid && canEdit && !editingPayment && (
        <Button
          size="sm"
          className="rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
          disabled={payment.isPending}
          onClick={() => setEditingPayment(true)}
        >
          Marquer comme payée
        </Button>
      )}
      {isPaid && canEdit && !editingPayment && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
            disabled={payment.isPending}
            onClick={markAsUnpaid}
          >
            Marquer comme non payée
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3]"
            disabled={payment.isPending}
            onClick={() => setEditingPayment(true)}
          >
            Modifier la date
          </Button>
        </div>
      )}
      {canEdit && editingPayment && (
        <div className="flex w-full flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
            Date du paiement *
            <Input
              type="date"
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
              value={paymentDate}
              onChange={(event) => setPaymentDate(event.target.value)}
              aria-label="Date du paiement"
              required
            />
          </label>
          <Button
            size="sm"
            className="rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
            disabled={payment.isPending || !paymentDate}
            onClick={savePayment}
          >
            {isPaid ? "Mettre à jour la date" : "Confirmer le paiement"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="rounded-[4px] text-[#41443D] hover:bg-[#EAE9E3]"
            disabled={payment.isPending}
            onClick={() => setEditingPayment(false)}
          >
            Annuler
          </Button>
        </div>
      )}
      {payment.isError && (
        <p role="alert" className="w-full text-xs text-destructive">
          Le paiement n&apos;a pas pu être mis à jour. Réessayez.
        </p>
      )}
    </div>
  );
}
