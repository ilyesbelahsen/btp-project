"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useAuthStore } from "@/stores/auth.store";
import { useFacturationAction } from "@/features/facturation/hooks/useSituations";
import type { Facture } from "@/features/facturation/types";
import {
  dateInputToIso,
  localDateInputValue,
} from "@/features/facturation/components/situation-formatters";

function isSent(facture: Facture) {
  return [
    "ENVOYEE",
    "PARTIELLEMENT_ENCAISSEE",
    "ENCAISSEE",
    "EN_RETARD",
  ].includes(facture.statut);
}

export function useSituationBillingPanel(
  chantierId: string,
  facture: Facture | null,
  situationId: string,
) {
  const [dateEnvoi, setDateEnvoi] = useState(localDateInputValue);
  const [dateEncaissement, setDateEncaissement] = useState(localDateInputValue);
  const [montantEncaissement, setMontantEncaissement] = useState(() =>
    facture
      ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse).toFixed(
          2,
        )
      : "",
  );
  const billingAction = useFacturationAction(chantierId);
  const { user } = useAuthStore();
  const canManage = ["ADMIN", "PATRON", "COMPTABLE"].includes(user?.role ?? "");
  const remaining = facture
    ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
    : 0;
  const isUnsent = Boolean(
    facture && ["BROUILLON", "ETABLIE"].includes(facture.statut),
  );
  const canReceivePayment = Boolean(
    facture && isSent(facture) && remaining > 0,
  );

  function createInvoice() {
    billingAction.mutate({ action: "create", situationId });
  }

  function sendInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!facture || !dateEnvoi) return;
    billingAction.mutate({
      action: "send",
      factureId: facture.id,
      dateEnvoi: dateInputToIso(dateEnvoi),
    });
  }

  function recordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(montantEncaissement);
    if (
      !facture ||
      !dateEncaissement ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return;
    }
    billingAction.mutate({
      action: "payment",
      factureId: facture.id,
      montant: amount,
      date: dateInputToIso(dateEncaissement),
    });
  }

  return {
    billingAction,
    canManage,
    canReceivePayment,
    createInvoice,
    dateEncaissement,
    dateEnvoi,
    isUnsent,
    montantEncaissement,
    onPayment: recordPayment,
    onSend: sendInvoice,
    remaining,
    setDateEncaissement,
    setDateEnvoi,
    setMontantEncaissement,
  };
}
