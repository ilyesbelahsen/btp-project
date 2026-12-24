import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { formatMoney } from "@/features/rapport/reporting.utils";
import { Kpi } from "@/features/rapport/components/ReportingSummary";

export function ReportingKpiGrid({ report }: { report: ReportingGlobal }) {
  return (
    <section
      aria-label="Indicateurs financiers"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
    >
      <Kpi
        label="Prix de vente HT"
        value={formatMoney(report.prixVenteHT)}
        tone="positive"
      />
      <Kpi
        label="Coût réel"
        value={formatMoney(report.coutTotal)}
        tone="negative"
      />
      <Kpi
        label="Marge estimée"
        value={formatMoney(report.margeEstimee)}
        tone={report.margeEstimee >= 0 ? "positive" : "negative"}
      />
      <Kpi
        label="Taux de marge"
        value={
          report.tauxMarge == null ? "-" : `${report.tauxMarge.toFixed(1)} %`
        }
        tone={report.margeEstimee >= 0 ? "positive" : "negative"}
      />
      <Kpi
        label="Sorties période"
        value={formatMoney(report.totalSorties)}
        tone="negative"
      />
      <Kpi
        label="Solde net période"
        value={formatMoney(report.soldeNet)}
        tone={report.soldeNet >= 0 ? "positive" : "negative"}
      />
    </section>
  );
}
