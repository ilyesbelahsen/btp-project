"use client";

import Link from "next/link";
import type { Facture } from "@/features/facturation/types";
import {
  formatDate,
  formatEuro,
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

export function SituationInvoiceSummary({
  facture,
  period,
}: {
  facture: Facture;
  period: string;
}) {
  return (
    <>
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
    </>
  );
}
