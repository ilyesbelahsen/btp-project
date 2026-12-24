"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useAuthStore } from "@/stores/auth.store";
import {
  useCreateFactureRetourGarantie,
  useFacturationAction,
} from "@/features/facturation/hooks/useSituations";
import type { RetourGarantieStatus } from "@/features/facturation/types";
import {
  dateInputToIso,
  getFacturationErrorMessage,
  localDateInputValue,
} from "@/features/facturation/components/situation-formatters";

export function useReturnGuaranteePanel(
  chantierId: string,
  status: RetourGarantieStatus | undefined,
) {
  const [dateEnvoi, setDateEnvoi] = useState(localDateInputValue);
  const [dateEncaissement, setDateEncaissement] = useState(localDateInputValue);
  const [montantEncaissement, setMontantEncaissement] = useState(() =>
    status?.facture
      ? Math.max(
          0,
          status.facture.montantNetAPayer - status.facture.montantEncaisse,
        ).toFixed(2)
      : "",
  );
  const user = useAuthStore((state) => state.user);
  const canManage = ["ADMIN", "PATRON", "COMPTABLE"].includes(user?.role ?? "");
  const createInvoice = useCreateFactureRetourGarantie(chantierId);
  const billingAction = useFacturationAction(chantierId);
  const facture = status?.facture;
  const remaining = facture
    ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
    : 0;
  const isSent = Boolean(
    facture &&
      ["ENVOYEE", "PARTIELLEMENT_ENCAISSEE", "ENCAISSEE", "EN_RETARD"].includes(
        facture.statut,
      ),
  );
  const canRecordPayment = Boolean(facture && isSent && remaining > 0);
  const error =
    createInvoice.isError || billingAction.isError
      ? getFacturationErrorMessage(createInvoice.error ?? billingAction.error)
      : null;

  function createReturnInvoice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dateEnvoi) return;
    createInvoice.mutate({ dateEnvoi: dateInputToIso(dateEnvoi) });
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
    canRecordPayment,
    createInvoice,
    createReturnInvoice,
    dateEncaissement,
    dateEnvoi,
    error,
    montantEncaissement,
    onPayment: recordPayment,
    onSend: sendInvoice,
    remaining,
    setDateEncaissement,
    setDateEnvoi,
    setMontantEncaissement,
  };
}
