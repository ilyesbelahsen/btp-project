import type { FactureDetail } from "@/features/facturation/types";
import { formatDate, formatMoney } from "@/features/facturation/facture-detail.utils";

const STATUS_LABELS: Record<FactureDetail["statut"], string> = {
  BROUILLON: "Brouillon",
  ETABLIE: "Établie",
  ENVOYEE: "Envoyée",
  PARTIELLEMENT_ENCAISSEE: "Partiellement encaissée",
  ENCAISSEE: "Encaissée",
  EN_RETARD: "En retard",
  ANNULEE: "Annulée",
};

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

export function FactureFinancialSummary({
  facture,
  chantierName,
}: {
  facture: FactureDetail;
  chantierName: string | null;
}) {
  const resteAPayer = Math.max(
    0,
    facture.montantNetAPayer - facture.montantEncaisse,
  );

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <h2 className="font-semibold text-stone-900">Détail financier</h2>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
          {STATUS_LABELS[facture.statut]}
        </span>
      </div>
      <dl className="grid gap-4 pt-4 sm:grid-cols-2">
        <DetailValue label="Chantier" value={chantierName ?? "—"} />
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
        <DetailValue label="Échéance" value={formatDate(facture.dateEcheance)} />
        <DetailValue label="Montant TTC" value={formatMoney(facture.montantTTC)} />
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
  );
}
