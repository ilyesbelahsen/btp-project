"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useChantier } from "@/features/chantier/hooks/useChantiers";
import { useFacture } from "@/features/facturation/hooks/useSituations";
import { useFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";
import { useOuvrierDetail } from "@/features/ouvriers/hooks/useOuvriers";
import { getReportingReturnHref } from "@/features/rapport/reporting-navigation";
import { getBreadcrumbItems } from "./dashboard-breadcrumbs.utils";

export function DashboardBreadcrumbs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const segments = pathname.split("/").filter(Boolean).slice(1);
  const [section, identifier] = segments;
  const chantierId =
    section === "chantiers" && identifier !== "nouveau"
      ? (identifier ?? "")
      : "";
  const ouvrierId =
    section === "ouvriers" && identifier !== "nouveau"
      ? (identifier ?? "")
      : "";
  const fournisseurId =
    section === "contacts" && identifier !== "nouveau"
      ? (identifier ?? "")
      : "";
  const factureId = section === "factures" ? (identifier ?? "") : "";

  const { data: chantier } = useChantier(chantierId);
  const { data: ouvrier } = useOuvrierDetail(ouvrierId);
  const { data: fournisseur } = useFournisseur(fournisseurId);
  const { data: facture } = useFacture(factureId);
  const reportingHref = getReportingReturnHref({
    retour: searchParams.get("retour") ?? undefined,
    preset: searchParams.get("preset") ?? undefined,
    dateFrom: searchParams.get("dateFrom") ?? undefined,
    dateTo: searchParams.get("dateTo") ?? undefined,
    chantierId: searchParams.get("chantierId") ?? undefined,
  });
  const items = getBreadcrumbItems(segments, {
    chantierName: chantier?.name,
    ouvrierName: ouvrier
      ? `${ouvrier.firstName} ${ouvrier.lastName}`.trim()
      : undefined,
    fournisseurName: fournisseur?.name,
    factureName: facture
      ? `Facture ${facture.numero ?? facture.id}`
      : undefined,
    factureChantier:
      facture?.situation?.chantier ?? facture?.chantier ?? undefined,
    facturePeriod: searchParams.get("periode") ?? undefined,
    reportingHref,
  });

  return (
    <nav
      aria-label="Fil d’Ariane"
      className="overflow-x-auto"
    >
      <ol className="flex min-h-9 min-w-max items-center gap-2 text-xs">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-[#A5A69F]"
                />
              )}
              {item.href && !isCurrent ? (
                <Link
                  href={item.href}
                  className="whitespace-nowrap text-[#74766E] transition-colors hover:text-[#B65326] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? "page" : undefined}
                  className={
                    isCurrent
                      ? "whitespace-nowrap font-medium text-[#252823]"
                      : "whitespace-nowrap text-[#74766E]"
                  }
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
