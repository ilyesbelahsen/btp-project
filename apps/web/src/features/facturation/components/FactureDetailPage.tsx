"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { useFacture } from "@/features/facturation/hooks/useSituations";
import type { FactureDetail } from "@/features/facturation/types";

const factureStatusLabels: Record<FactureDetail["statut"], string> = {
  BROUILLON: "Brouillon",
  ETABLIE: "Établie",
  ENVOYEE: "Envoyée",
  PARTIELLEMENT_ENCAISSEE: "Partiellement encaissée",
  ENCAISSEE: "Encaissée",
  EN_RETARD: "En retard",
  ANNULEE: "Annulée",
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime())
    ? "—"
    : new Intl.DateTimeFormat("fr-FR").format(parsedDate);
}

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
  const resteAPayer = Math.max(
    0,
    facture.montantNetAPayer - facture.montantEncaisse,
  );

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

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <h2 className="font-semibold text-stone-900">Détail financier</h2>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              {factureStatusLabels[facture.statut]}
            </span>
          </div>
          <dl className="grid gap-4 pt-4 sm:grid-cols-2">
            <DetailValue label="Chantier" value={chantier?.name ?? "—"} />
            <DetailValue
              label="Période"
              value={
                facture.situation ? formatDate(facture.situation.periode) : "—"
              }
            />
            <DetailValue
              label="Date d’émission"
              value={formatDate(facture.dateEmission)}
            />
            <DetailValue
              label="Échéance"
              value={formatDate(facture.dateEcheance)}
            />
            <DetailValue
              label="Montant TTC"
              value={formatMoney(facture.montantTTC)}
            />
            <DetailValue
              label="Montant encaissé"
              value={formatMoney(facture.montantEncaisse)}
            />
            <DetailValue
              label="Reste à encaisser"
              value={formatMoney(resteAPayer)}
              emphasized
            />
          </dl>
        </section>

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold text-stone-900">Encaissements</h2>
          {facture.encaissements.length ? (
            <ul className="divide-y divide-stone-100">
              {facture.encaissements.map((encaissement) => (
                <li
                  key={encaissement.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-stone-900">
                      {formatDate(encaissement.date)}
                    </p>
                    {encaissement.reference && (
                      <p className="text-xs text-stone-500">
                        Référence : {encaissement.reference}
                      </p>
                    )}
                    {encaissement.commentaire && (
                      <p className="text-xs text-stone-500">
                        {encaissement.commentaire}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-stone-900">
                    {formatMoney(encaissement.montant)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone-500">
              Aucun encaissement enregistré pour cette facture.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function DetailValue({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs font-medium text-stone-500">{label}</dt>
      <dd
        className={`mt-1 text-sm ${
          emphasized
            ? "font-semibold text-orange-800"
            : "font-medium text-stone-900"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
