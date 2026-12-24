"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useChantier } from "@/features/chantier/hooks/useChantiers";
import { useFacture } from "@/features/facturation/hooks/useSituations";
import { useFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";
import { useOuvrierDetail } from "@/features/ouvriers/hooks/useOuvriers";
import { getReportingReturnHref } from "@/features/rapport/reporting-navigation";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

const CHANTIER_PAGE_LABELS: Record<string, string> = {
  depenses: "Dépenses",
  indicateurs: "Indicateurs",
  modifier: "Modifier le chantier",
  ouvriers: "Ouvriers affectés",
  situations: "Situations",
  taches: "Tâches",
};

function getBreadcrumbItems(
  segments: string[],
  context: {
    chantierName?: string;
    chantierId?: string;
    ouvrierName?: string;
    fournisseurName?: string;
    factureName?: string;
    factureChantier?: { id: string; name: string };
    facturePeriod?: string;
    reportingHref: string | null;
  },
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ label: "Accueil", href: "/dashboard" }];
  const [section, identifier, subpage, nestedPage] = segments;

  if (!section) return [{ label: "Accueil" }];

  if (section === "chantiers") {
    items.push(
      context.reportingHref
        ? { label: "Reporting", href: context.reportingHref }
        : { label: "Chantiers", href: "/dashboard/chantiers" },
    );
    if (identifier === "nouveau") {
      items.push({ label: "Nouveau chantier" });
    } else if (identifier) {
      const chantierName = context.chantierName ?? "Chantier";
      if (subpage) {
        if (subpage === "taches" && nestedPage === "ocr") {
          items.push({
            label: chantierName,
            href: `/dashboard/chantiers/${identifier}/situations`,
          });
          items.push({
            label: "Tâches",
            href: `/dashboard/chantiers/${identifier}/taches`,
          });
          items.push({ label: "Importer un devis" });
          return items;
        }
        items.push({
          label: chantierName,
          href:
            subpage === "situations"
              ? undefined
              : `/dashboard/chantiers/${identifier}/situations`,
        });
        const pageLabel =
          subpage === "taches" && nestedPage === "ocr"
            ? "Importer un devis"
            : CHANTIER_PAGE_LABELS[subpage] ?? "Détail";
        items.push({ label: pageLabel });
      } else {
        items.push({ label: chantierName });
      }
    }
    return items;
  }

  if (section === "ouvriers") {
    items.push({ label: "Ouvriers", href: "/dashboard/ouvriers" });
    if (!identifier) return items;
    items.push({
      label:
        identifier === "nouveau"
          ? "Nouvel ouvrier"
          : context.ouvrierName ?? "Fiche ouvrier",
    });
    return items;
  }

  if (section === "contacts") {
    items.push(
      context.reportingHref
        ? { label: "Reporting", href: context.reportingHref }
        : { label: "Contacts", href: "/dashboard/contacts" },
    );
    if (!identifier) return items;
    items.push({
      label:
        identifier === "nouveau"
          ? "Nouveau contact"
          : context.fournisseurName ?? "Fiche fournisseur",
    });
    return items;
  }

  if (section === "factures") {
    if (context.reportingHref) {
      items.push({ label: "Reporting", href: context.reportingHref });
    } else if (context.factureChantier) {
      items.push({
        label: "Chantiers",
        href: "/dashboard/chantiers",
      });
      items.push({
        label: context.factureChantier.name,
        href: `/dashboard/chantiers/${context.factureChantier.id}/situations`,
      });
      if (context.facturePeriod) {
        items.push({
          label: "Situations",
          href: `/dashboard/chantiers/${context.factureChantier.id}/situations?periode=${encodeURIComponent(context.facturePeriod)}`,
        });
      }
    }
    items.push({ label: context.factureName ?? "Facture" });
    return items;
  }

  if (section === "reporting") {
    items.push({ label: "Reporting" });
    return items;
  }

  if (section === "paie") {
    items.push({ label: "Paie", href: "/dashboard/paie" });
    if (identifier === "indemnites") {
      items.push({ label: "Indemnités" });
    }
    return items;
  }

  if (section === "parametres" && identifier === "zones") {
    items.push({ label: "Paramètres" });
    items.push({ label: "Zones" });
    return items;
  }

  const sectionLabels: Record<string, string> = {
    dashboard: "Accueil",
    entreprise: "Entreprise",
    forbidden: "Accès refusé",
    "notes-de-frais": "Notes de frais",
    pointages: "Pointages",
  };
  items.push({ label: sectionLabels[section] ?? "Page" });
  return items;
}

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
