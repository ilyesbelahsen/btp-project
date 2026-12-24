"use client";

import { CircleDollarSign, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SituationInvoiceActions } from "@/features/facturation/components/SituationInvoiceActions";
import { SituationInvoiceSummary } from "@/features/facturation/components/SituationInvoiceSummary";
import { useSituationBillingPanel } from "@/features/facturation/hooks/useSituationBillingPanel";
import type { Facture } from "@/features/facturation/types";
import {
  formatEuro,
  getFacturationErrorMessage,
} from "@/features/facturation/components/situation-formatters";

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
  const billing = useSituationBillingPanel(chantierId, facture, situationId);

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
      {!facture && (
        <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
          <p className="text-sm font-medium text-[#252823]">
            Aucune facture associée
          </p>
          <p className="mt-1 text-xs text-[#74766E]">
            Montant facturable : {formatEuro(montantFacturableHT)} HT
          </p>
          {billing.canManage && (
            <Button
              size="sm"
              className="mt-3 min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
              disabled={billing.billingAction.isPending}
              onClick={billing.createInvoice}
            >
              <FileText aria-hidden="true" />
              Établir la facture
            </Button>
          )}
        </div>
      )}
      {facture && (
        <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
          <SituationInvoiceSummary facture={facture} period={period} />
          <SituationInvoiceActions
            canManage={billing.canManage}
            isUnsent={billing.isUnsent}
            canReceivePayment={billing.canReceivePayment}
            isPending={billing.billingAction.isPending}
            dateEnvoi={billing.dateEnvoi}
            dateEncaissement={billing.dateEncaissement}
            montantEncaissement={billing.montantEncaissement}
            remaining={billing.remaining}
            onDateEnvoiChange={billing.setDateEnvoi}
            onDateEncaissementChange={billing.setDateEncaissement}
            onMontantEncaissementChange={billing.setMontantEncaissement}
            onSend={billing.onSend}
            onPayment={billing.onPayment}
          />
          {facture.statut === "ENCAISSEE" && (
            <p className="mt-3 border-t border-[#DEDED6] pt-3 text-xs font-medium text-emerald-800">
              Facture encaissée en totalité.
            </p>
          )}
        </div>
      )}
      {billing.billingAction.isError && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {getFacturationErrorMessage(billing.billingAction.error)}
        </p>
      )}
    </section>
  );
}
