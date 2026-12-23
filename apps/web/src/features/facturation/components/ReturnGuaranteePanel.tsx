"use client";

import Link from "next/link";
import { useState } from "react";
import { LockKeyhole, Send, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth.store";
import {
  useCreateFactureRetourGarantie,
  useFacturationAction,
} from "@/features/facturation/hooks/useSituations";
import type { RetourGarantieStatus } from "@/features/facturation/types";
import {
  dateInputToIso,
  formatEuro,
  getFacturationErrorMessage,
  localDateInputValue,
} from "@/features/facturation/components/situation-formatters";

const INVOICE_STATUS: Record<string, string> = {
  BROUILLON: "Brouillon",
  ETABLIE: "Établie",
  ENVOYEE: "Envoyée au client",
  PARTIELLEMENT_ENCAISSEE: "Partiellement encaissée",
  ENCAISSEE: "Encaissée",
  EN_RETARD: "En retard",
  ANNULEE: "Annulée",
};

export function ReturnGuaranteePanel({
  chantierId,
  period,
  status,
  isLoading,
  isError,
  onRetry,
}: {
  chantierId: string;
  period: string;
  status: RetourGarantieStatus | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const [dateEnvoi, setDateEnvoi] = useState(localDateInputValue);
  const [dateEncaissement, setDateEncaissement] =
    useState(localDateInputValue);
  const [montantEncaissement, setMontantEncaissement] = useState(() =>
    status?.facture
      ? Math.max(
          0,
          status.facture.montantNetAPayer - status.facture.montantEncaisse,
        ).toFixed(2)
      : "",
  );
  const user = useAuthStore((state) => state.user);
  const canManage = ["ADMIN", "PATRON", "COMPTABLE"].includes(
    user?.role ?? "",
  );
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

  function createReturnInvoice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dateEnvoi) return;
    createInvoice.mutate({ dateEnvoi: dateInputToIso(dateEnvoi) });
  }

  function sendInvoice(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!facture || !dateEnvoi) return;
    billingAction.mutate({
      action: "send",
      factureId: facture.id,
      dateEnvoi: dateInputToIso(dateEnvoi),
    });
  }

  function recordPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(montantEncaissement);
    if (!facture || !dateEncaissement || !Number.isFinite(amount) || amount <= 0) {
      return;
    }
    billingAction.mutate({
      action: "payment",
      factureId: facture.id,
      montant: amount,
      date: dateInputToIso(dateEncaissement),
    });
  }

  if (isLoading) {
    return (
      <div
        role="status"
        className="h-20 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
      />
    );
  }
  if (isError || !status) {
    return (
      <section className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4">
        <p className="text-sm text-red-800">
          Impossible de charger les règles de retenue de garantie.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 rounded-[4px]"
          onClick={onRetry}
        >
          Réessayer
        </Button>
      </section>
    );
  }
  if (!status.retenueGarantieActive) return null;

  const tasksBelowThreshold = status.taches.filter(
    (task) => task.avancementCumule < status.avancementMax,
  );

  return (
    <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#F5EDE7] text-[#B65326]">
            <LockKeyhole aria-hidden="true" className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#252823]">
              Retenue de garantie
            </h2>
            <p className="mt-1 text-xs text-[#74766E]">
              {status.tauxRetenueGarantie.toLocaleString("fr-FR")} % ·{" "}
              {formatEuro(status.montantHT)} HT · Avancement du chantier :{" "}
              {status.avancementGlobal.toLocaleString("fr-FR")} %
            </p>
          </div>
        </div>
        {status.eligible && !facture && (
          <span className="rounded-[4px] bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            Prête à facturer
          </span>
        )}
      </div>

      {!facture && !status.eligible && (
        <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
          <p className="text-sm font-medium text-[#252823]">
            En attente de l’avancement final
          </p>
          <p className="mt-1 text-xs leading-5 text-[#74766E]">
            Chaque tâche doit atteindre {status.avancementMax.toLocaleString("fr-FR")} %
            pour débloquer la facture de restitution.
          </p>
          {tasksBelowThreshold.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-medium text-[#B65326]">
                Voir les {tasksBelowThreshold.length} tâche
                {tasksBelowThreshold.length > 1 ? "s" : ""} restantes
              </summary>
              <ul className="mt-2 space-y-1">
                {tasksBelowThreshold.map((task) => (
                  <li
                    key={task.id}
                    className="flex justify-between gap-3 text-xs text-[#41443D]"
                  >
                    <span>{task.libelle}</span>
                    <span className="shrink-0 tabular-nums text-[#74766E]">
                      {task.avancementCumule.toLocaleString("fr-FR")} %
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      {status.eligible && !facture && canManage && (
        <form
          onSubmit={createReturnInvoice}
          className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
            Date d’envoi au client *
            <Input
              type="date"
              value={dateEnvoi}
              onChange={(event) => setDateEnvoi(event.target.value)}
              required
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
            disabled={createInvoice.isPending || !dateEnvoi}
          >
            <Send aria-hidden="true" />
            Émettre et marquer envoyée
          </Button>
          <p className="w-full text-xs text-[#74766E]">
            La facture sera créée et enregistrée comme envoyée au client.
          </p>
        </form>
      )}

      {status.eligible && !facture && !canManage && (
        <p className="mt-3 text-xs text-[#74766E]">
          La retenue est prête ; son émission est réservée au patron ou au comptable.
        </p>
      )}

      {facture && (
        <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-[#252823]">
              Facture de restitution · {INVOICE_STATUS[facture.statut]}
            </p>
            <Link
              href={`/dashboard/factures/${facture.id}?periode=${period.slice(0, 7)}`}
              className="text-xs font-medium text-[#B65326] underline underline-offset-2 hover:text-[#252823]"
            >
              Voir la facture
            </Link>
          </div>
          <p className="mt-1 text-xs text-[#74766E]">
            {formatEuro(facture.montantNetAPayer)} à régler ·{" "}
            {formatEuro(facture.montantEncaisse)} encaissé
          </p>

          {canManage && ["BROUILLON", "ETABLIE"].includes(facture.statut) && (
            <form
              onSubmit={sendInvoice}
              className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
            >
              <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
                Date d’envoi *
                <Input
                  type="date"
                  value={dateEnvoi}
                  onChange={(event) => setDateEnvoi(event.target.value)}
                  required
                  className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
                />
              </label>
              <Button
                type="submit"
                size="sm"
                variant="outline"
                className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
                disabled={billingAction.isPending || !dateEnvoi}
              >
                <Send aria-hidden="true" />
                Marquer envoyée
              </Button>
            </form>
          )}

          {canManage && canRecordPayment && (
            <form
              onSubmit={recordPayment}
              className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
            >
              <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
                Montant encaissé (€) *
                <Input
                  type="number"
                  min="0.01"
                  max={remaining}
                  step="0.01"
                  value={montantEncaissement}
                  onChange={(event) =>
                    setMontantEncaissement(event.target.value)
                  }
                  placeholder={remaining.toFixed(2)}
                  required
                  className="w-40 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
                Date *
                <Input
                  type="date"
                  value={dateEncaissement}
                  onChange={(event) =>
                    setDateEncaissement(event.target.value)
                  }
                  required
                  className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
                />
              </label>
              <Button
                type="submit"
                size="sm"
                variant="outline"
                className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
                disabled={
                  billingAction.isPending ||
                  !dateEncaissement ||
                  !montantEncaissement ||
                  Number(montantEncaissement) > remaining
                }
              >
                <Wallet aria-hidden="true" />
                Enregistrer l’encaissement
              </Button>
              <p className="w-full text-xs text-[#74766E]">
                Reste à encaisser : {formatEuro(remaining)}
              </p>
            </form>
          )}
        </div>
      )}
      {(createInvoice.isError || billingAction.isError) && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
