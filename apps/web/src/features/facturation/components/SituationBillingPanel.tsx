"use client";

import Link from "next/link";
import { useState } from "react";
import { CircleDollarSign, FileText, Send, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth.store";
import { useFacturationAction } from "@/features/facturation/hooks/useSituations";
import type { Facture } from "@/features/facturation/types";
import {
  dateInputToIso,
  formatDate,
  formatEuro,
  getFacturationErrorMessage,
  localDateInputValue,
} from "@/features/facturation/components/situation-formatters";

const FACTURE_STATUTS: Record<Facture["statut"], string> = {
  BROUILLON: "Brouillon",
  ETABLIE: "Établie",
  ENVOYEE: "Envoyée au client",
  PARTIELLEMENT_ENCAISSEE: "Partiellement encaissée",
  ENCAISSEE: "Encaissée",
  EN_RETARD: "En retard",
  ANNULEE: "Annulée",
};

function isSent(facture: Facture) {
  return [
    "ENVOYEE",
    "PARTIELLEMENT_ENCAISSEE",
    "ENCAISSEE",
    "EN_RETARD",
  ].includes(facture.statut);
}

export function SituationBillingPanel({
  chantierId,
  period,
  facture,
  situationId,
  montantFacturableHT,
}: {
  chantierId: string;
  period: string;
  facture: Facture | null;
  situationId: string;
  montantFacturableHT: number;
}) {
  const [dateEnvoi, setDateEnvoi] = useState(localDateInputValue);
  const [dateEncaissement, setDateEncaissement] =
    useState(localDateInputValue);
  const [montantEncaissement, setMontantEncaissement] = useState(() =>
    facture
      ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse).toFixed(
          2,
        )
      : "",
  );
  const billingAction = useFacturationAction(chantierId);
  const { user } = useAuthStore();
  const canManage = ["ADMIN", "PATRON", "COMPTABLE"].includes(
    user?.role ?? "",
  );
  const remaining = facture
    ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
    : 0;
  const hasInvoice = facture !== null;
  const isUnsent = Boolean(
    facture && ["BROUILLON", "ETABLIE"].includes(facture.statut),
  );
  const canReceivePayment = Boolean(
    facture && isSent(facture) && remaining > 0,
  );
  const hasPending = billingAction.isPending;

  function createInvoice() {
    billingAction.mutate({ action: "create", situationId });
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

  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[#F5EDE7] text-[#B65326]">
          <CircleDollarSign aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[#252823]">Facturation</h3>
          <p className="mt-1 text-xs leading-5 text-[#74766E]">
            La facture de situation est créée lors de sa validation.
          </p>
        </div>
      </div>

      {!hasInvoice && (
        <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
          <p className="text-sm font-medium text-[#252823]">
            Aucune facture associée
          </p>
          <p className="mt-1 text-xs text-[#74766E]">
            Montant facturable : {formatEuro(montantFacturableHT)} HT
          </p>
          {canManage && (
            <Button
              size="sm"
              className="mt-3 min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
              disabled={hasPending}
              onClick={createInvoice}
            >
              <FileText aria-hidden="true" />
              Établir la facture
            </Button>
          )}
        </div>
      )}

      {facture && (
        <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-[#252823]">
                Facture {facture.numero ?? "sans numéro"}
              </p>
              <p className="mt-1 text-xs text-[#74766E]">
                {FACTURE_STATUTS[facture.statut]}
                {facture.dateEnvoi
                  ? ` · envoyée le ${formatDate(facture.dateEnvoi)}`
                  : ""}
              </p>
            </div>
            <Link
              href={`/dashboard/factures/${facture.id}?periode=${period.slice(0, 7)}`}
              className="text-xs font-medium text-[#B65326] underline underline-offset-2 hover:text-[#252823]"
            >
              Détail de la facture
            </Link>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-[#DEDED6] pt-3 text-xs sm:max-w-md">
            <div>
              <dt className="text-[#74766E]">Montant à régler</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-[#252823]">
                {formatEuro(facture.montantNetAPayer)}
              </dd>
            </div>
            <div>
              <dt className="text-[#74766E]">Déjà encaissé</dt>
              <dd className="mt-0.5 font-semibold tabular-nums text-[#252823]">
                {formatEuro(facture.montantEncaisse)}
              </dd>
            </div>
            {facture.statut === "ANNULEE" && facture.motif && (
              <div className="col-span-2">
                <dt className="text-[#74766E]">Motif d’annulation</dt>
                <dd className="mt-0.5 text-[#41443D]">{facture.motif}</dd>
              </div>
            )}
          </dl>

          {canManage && isUnsent && (
            <form
              onSubmit={sendInvoice}
              className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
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
                className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
                disabled={hasPending || !dateEnvoi}
              >
                <Send aria-hidden="true" />
                Marquer envoyée au client
              </Button>
            </form>
          )}

          {canManage && canReceivePayment && (
            <form
              onSubmit={recordPayment}
              className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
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
                className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
                disabled={
                  hasPending ||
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
          {facture.statut === "ENCAISSEE" && (
            <p className="mt-3 border-t border-[#DEDED6] pt-3 text-xs font-medium text-emerald-800">
              Facture encaissée en totalité.
            </p>
          )}
        </div>
      )}

      {billingAction.isError && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {getFacturationErrorMessage(billingAction.error)}
        </p>
      )}
    </section>
  );
}
