import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import { formatDate, formatMoney } from "@/features/rapport/reporting.utils";

export function PayablesSection({
  report,
  reportingReturnQuery,
}: {
  report: ReportingGlobal;
  reportingReturnQuery: string;
}) {
  const { sousTraitance, materiaux } = report.depensesAPayer;

  return (
    <section aria-label="Factures à payer">
      <div className="mb-4">
        <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
          Factures à payer
        </h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Sous-traitance par chantier et matériaux regroupés par fournisseur.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
          <h3 className="mb-3 text-sm font-medium text-[#252823]">
            Sous-traitance par chantier
          </h3>
          {sousTraitance.length ? (
            <ul className="divide-y divide-[#DEDED6]">
              {sousTraitance.map((depense) => (
                <li
                  key={depense.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#252823]">
                      {depense.chantier}
                    </p>
                    <p className="truncate text-xs text-[#74766E]">
                      {depense.fournisseur}
                      {depense.description ? ` · ${depense.description}` : ""}
                    </p>
                    <p className="text-xs text-[#74766E]">
                      {formatDate(depense.date)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-semibold tabular-nums text-[#252823]">
                      {formatMoney(depense.montant)}
                    </span>
                    <Link
                      href={`/dashboard/chantiers/${depense.chantierId}/depenses?${reportingReturnQuery}#depense-${depense.id}`}
                      className="inline-flex min-h-8 items-center gap-1 rounded-[4px] border border-[#DEDED6] px-2 py-1 text-xs font-medium text-[#41443D] transition-colors hover:bg-[#F5EDE7] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                      aria-label={`Voir plus : ${depense.description || depense.fournisseur}`}
                    >
                      Voir plus{" "}
                      <ArrowUpRight aria-hidden="true" className="size-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#74766E]">
              Aucune dépense de sous-traitance à payer.
            </p>
          )}
        </div>
        <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
          <h3 className="mb-3 text-sm font-medium text-[#252823]">
            Matériaux par fournisseur
          </h3>
          {materiaux.length ? (
            <ul className="divide-y divide-[#DEDED6]">
              {materiaux.map((groupe) => (
                <li
                  key={groupe.fournisseurId ?? groupe.fournisseur}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-[#252823]">
                      {groupe.fournisseur}
                    </p>
                    <p className="text-xs text-[#74766E]">
                      {groupe.nombreDepenses} dépense
                      {groupe.nombreDepenses === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-semibold tabular-nums text-[#252823]">
                      {formatMoney(groupe.montant)}
                    </span>
                    <Link
                      href={
                        groupe.fournisseurId
                          ? `/dashboard/contacts/${groupe.fournisseurId}?${reportingReturnQuery}`
                          : "/dashboard/contacts"
                      }
                      className="inline-flex min-h-8 items-center gap-1 rounded-[4px] border border-[#DEDED6] px-2 py-1 text-xs font-medium text-[#41443D] transition-colors hover:bg-[#F5EDE7] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                      aria-label={`Voir plus : ${groupe.fournisseur}`}
                    >
                      Voir plus{" "}
                      <ArrowUpRight aria-hidden="true" className="size-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#74766E]">
              Aucune dépense de matériaux à payer.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
