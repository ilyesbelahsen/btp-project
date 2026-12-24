import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReportingGlobal } from "@/features/rapport/reporting.types";
import {
  formatDate,
  formatMoney,
  unpaidInvoiceStatusLabel,
} from "@/features/rapport/reporting.utils";

export function UnpaidInvoicesSection({
  report,
  reportingReturnQuery,
}: {
  report: ReportingGlobal;
  reportingReturnQuery: string;
}) {
  const { facturesNonEncaissees } = report;

  return (
    <section aria-label="Factures non encaissées">
      <div className="mb-4">
        <h2 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
          Factures non encaissées
        </h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Factures de situations envoyées ou en attente de règlement.
        </p>
      </div>
      <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
        {facturesNonEncaissees.length ? (
          <ul className="divide-y divide-[#DEDED6]">
            {facturesNonEncaissees.map((facture) => (
              <li
                key={facture.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#252823]">
                    {facture.numero
                      ? `Facture ${facture.numero}`
                      : `Facture · ${facture.chantier}`}
                  </p>
                  <p className="text-xs text-[#74766E]">
                    {facture.chantier} ·{" "}
                    {unpaidInvoiceStatusLabel(facture.statut)}
                  </p>
                  <p className="text-xs text-[#74766E]">
                    Échéance :{" "}
                    {facture.dateEcheance
                      ? formatDate(facture.dateEcheance)
                      : "Non définie"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums text-[#252823]">
                    {formatMoney(facture.montantRestant)}
                  </span>
                  <Link
                    href={`/dashboard/factures/${facture.id}?${reportingReturnQuery}`}
                    className="inline-flex min-h-8 items-center gap-1 rounded-[4px] border border-[#DEDED6] px-2 py-1 text-xs font-medium text-[#41443D] transition-colors hover:bg-[#F5EDE7] hover:text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#D86E3B]"
                    aria-label={`Voir plus : facture ${facture.numero ?? facture.id}`}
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
            Aucune facture non encaissée.
          </p>
        )}
      </div>
    </section>
  );
}
