import type { ReportingChantier } from "@/features/rapport/reporting.types";
import {
  alertClass,
  alertLabel,
  formatMoney,
  statusLabel,
} from "@/features/rapport/reporting.utils";
import { cn } from "@/lib/utils";

export function Kpi({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  return (
    <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
      <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
        {label}
      </p>
      <p
        className={cn(
          "mt-3 text-xl font-semibold tracking-[-0.035em] tabular-nums text-[#252823]",
          tone === "positive" && "text-emerald-700",
          tone === "negative" && "text-red-700",
        )}
      >
        {value}
      </p>
    </div>
  );
}

export function CostLine({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[#DEDED6] py-2 text-sm last:border-0">
      <span className="text-[#74766E]">{label}</span>
      <span className="font-semibold tabular-nums text-[#252823]">
        {formatMoney(value)}
      </span>
    </div>
  );
}

export function ReportTable({
  chantiers,
}: {
  chantiers: ReportingChantier[];
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <table className="w-full min-w-[1100px] text-sm text-[#41443D]">
        <thead className="bg-[#ECEBE5] text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#74766E]">
          <tr>
            <th className="px-4 py-3">Chantier</th>
            <th className="px-4 py-3">Statut</th>
            <th className="px-4 py-3 text-right">Vente HT</th>
            <th className="px-4 py-3 text-right">Budget consommé</th>
            <th className="px-4 py-3 text-right">Main-d&apos;œuvre</th>
            <th className="px-4 py-3 text-right">Sous-traitance</th>
            <th className="px-4 py-3 text-right">Matériaux</th>
            <th className="px-4 py-3 text-right">Total</th>
            <th className="px-4 py-3">Alerte</th>
          </tr>
        </thead>
        <tbody>
          {chantiers.map((chantier) => (
            <tr key={chantier.id} className="border-t border-[#DEDED6]">
              <td className="px-4 py-3 font-medium text-[#252823]">
                {chantier.name}
              </td>
              <td className="px-4 py-3 text-[#74766E]">
                {statusLabel(chantier.status)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.prixVenteHT)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {chantier.budgetConsomme === null
                  ? "-"
                  : `${chantier.budgetConsomme.toFixed(1)} %`}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.coutMainOeuvre)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.coutSousTraitance)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.coutMateriaux)}
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums">
                {formatMoney(chantier.coutTotal)}
              </td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    "inline-flex rounded-[4px] px-2 py-1 text-xs font-semibold",
                    alertClass(chantier.alerte),
                  )}
                >
                  {alertLabel(chantier.alerte)}
                </span>
              </td>
            </tr>
          ))}
          {!chantiers.length && (
            <tr>
              <td colSpan={9} className="px-4 py-8 text-center text-[#74766E]">
                Aucun chantier sur cette période.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
