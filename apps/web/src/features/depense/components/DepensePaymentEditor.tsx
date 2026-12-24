"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateDepensePaiement } from "@/features/depense/hooks/useDepenses";
import { formatDate } from "@/features/depense/components/formatters";
import type { Depense } from "@/features/depense/types";

export function DepensePaymentEditor({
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

  function savePayment(): void {
    if (!paymentDate) return;
    payment.mutate(
      {
        id: depense.id,
        dto: { statut: "PAYEE", datePaiement: paymentDate },
      },
      { onSuccess: () => setEditingPayment(false) },
    );
  }

  function markAsUnpaid(): void {
    payment.mutate(
      { id: depense.id, dto: { statut: "NON_PAYEE" } },
      { onSuccess: () => setEditingPayment(false) },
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
