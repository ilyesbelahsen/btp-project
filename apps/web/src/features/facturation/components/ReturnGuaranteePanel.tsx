"use client";

import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReturnGuaranteePanel } from "@/features/facturation/hooks/useReturnGuaranteePanel";
import type { RetourGarantieStatus } from "@/features/facturation/types";
import { formatEuro } from "@/features/facturation/components/situation-formatters";
import { ReturnGuaranteeCreateForm } from "@/features/facturation/components/ReturnGuaranteeCreateForm";
import { ReturnGuaranteeEligibility } from "@/features/facturation/components/ReturnGuaranteeEligibility";
import { ReturnGuaranteeInvoicePanel } from "@/features/facturation/components/ReturnGuaranteeInvoicePanel";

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
  const panel = useReturnGuaranteePanel(chantierId, status);
  const facture = status?.facture;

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

      {!facture && <ReturnGuaranteeEligibility status={status} />}
      {status.eligible && !facture && panel.canManage && (
        <ReturnGuaranteeCreateForm
          dateEnvoi={panel.dateEnvoi}
          isPending={panel.createInvoice.isPending}
          onDateChange={panel.setDateEnvoi}
          onSubmit={panel.createReturnInvoice}
        />
      )}
      {status.eligible && !facture && !panel.canManage && (
        <p className="mt-3 text-xs text-[#74766E]">
          La retenue est prête ; son émission est réservée au patron ou au
          comptable.
        </p>
      )}
      {facture && (
        <ReturnGuaranteeInvoicePanel
          facture={facture}
          period={period}
          canManage={panel.canManage}
          canRecordPayment={panel.canRecordPayment}
          remaining={panel.remaining}
          isPending={panel.billingAction.isPending}
          dateEnvoi={panel.dateEnvoi}
          dateEncaissement={panel.dateEncaissement}
          montantEncaissement={panel.montantEncaissement}
          onDateEnvoiChange={panel.setDateEnvoi}
          onDateEncaissementChange={panel.setDateEncaissement}
          onMontantEncaissementChange={panel.setMontantEncaissement}
          onSend={panel.onSend}
          onPayment={panel.onPayment}
        />
      )}
      {(panel.createInvoice.isError || panel.billingAction.isError) && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {panel.error}
        </p>
      )}
    </section>
  );
}
