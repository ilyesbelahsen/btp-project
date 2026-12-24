import { CHANTIER_PAGE_LABELS, type BreadcrumbItem } from "./dashboard-breadcrumbs.types";

export function getBreadcrumbItems(
  segments: string[],
  context: {
    chantierName?: string;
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
      items.push({ label: "Chantiers", href: "/dashboard/chantiers" });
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
