"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { useFacture } from "@/features/facturation/hooks/useSituations";
import { FactureFinancialSummary } from "@/features/facturation/components/FactureFinancialSummary";
import { FactureEncaissements } from "@/features/facturation/components/FactureEncaissements";

export function FactureDetailPage({
  factureId,
  returnPeriod,
  returnToReporting,
}: {
  factureId: string;
  returnPeriod?: string;
  returnToReporting?: string | null;
}) {
  const {
    data: facture,
    isLoading,
    isFetching,
    isError,
  } = useFacture(factureId);

  if (isLoading || isFetching) {
    return (
      <p className="m-6 rounded-lg border border-stone-200 bg-white p-5 text-sm text-stone-500">
        Chargement de la facture…
      </p>
    );
  }
  if (isError || !facture) {
    return (
      <p className="m-6 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Impossible de charger cette facture.
      </p>
    );
  }

  const chantier = facture.situation?.chantier ?? facture.chantier ?? null;
  const period =
    facture.situation?.periode.slice(0, 7) ??
    (/^\d{4}-(0[1-9]|1[0-2])$/.test(returnPeriod ?? "")
      ? returnPeriod
      : undefined);
  const returnHref =
    returnToReporting ??
    (chantier
      ? `/dashboard/chantiers/${chantier.id}/situations${period ? `?periode=${period}` : ""}`
      : "/dashboard/reporting");
  const returnLabel =
    returnToReporting || !chantier
      ? "Retour au reporting"
      : "Retour à la situation du chantier";
  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader
          eyebrow="Facturation"
          title={`Facture ${facture.numero ?? facture.id}`}
          description={chantier?.name ?? "Chantier non renseigné"}
          leading={
            <Link href={returnHref} aria-label={returnLabel}>
              <Button variant="ghost" size="icon">
                <ArrowLeft aria-hidden="true" className="size-4" />
              </Button>
            </Link>
          }
        />

        <FactureFinancialSummary
          facture={facture}
          chantierName={chantier?.name ?? null}
        />
        <FactureEncaissements encaissements={facture.encaissements} />
      </div>
    </div>
  );
}
