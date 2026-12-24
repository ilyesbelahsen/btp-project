import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { formatMoney } from "@/features/rapport/reporting.utils";
import { CostLine } from "@/features/rapport/components/ReportingSummary";

export function ReportingCostBreakdown({
  report,
}: {
  report: ReportingGlobal;
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
      <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium tracking-[-0.02em] text-[#252823]">
            Répartition des entrées
          </h2>
          <span className="text-sm font-semibold tabular-nums text-emerald-700">
            {formatMoney(report.totalEntrees)}
          </span>
        </div>
        <p className="mb-2 text-xs text-[#74766E]">
          Encaissements par type de facture
        </p>
        {report.repartitionEntrees ? (
          <>
            <CostLine
              label="Factures de situation"
              value={report.repartitionEntrees.situations}
            />
            <CostLine
              label="Retours de garantie"
              value={report.repartitionEntrees.retoursGarantie}
            />
          </>
        ) : (
          <p className="text-sm text-amber-800">
            Détail indisponible. Actualisez le reporting après le redémarrage de
            l&apos;API.
          </p>
        )}
      </div>
      <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
        <h2 className="mb-3 text-sm font-medium tracking-[-0.02em] text-[#252823]">
          Répartition des sorties
        </h2>
        <CostLine
          label="Main-d'œuvre interne"
          value={report.coutMainOeuvre}
        />
        <CostLine label="Sous-traitance" value={report.coutSousTraitance} />
        <CostLine label="Matériaux" value={report.coutMateriaux} />
        <CostLine label="Autres" value={report.coutAutres} />
        <CostLine label="Total" value={report.coutTotal} />
      </div>
    </div>
  );
}
