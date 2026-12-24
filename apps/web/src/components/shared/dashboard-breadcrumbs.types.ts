export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export const CHANTIER_PAGE_LABELS: Record<string, string> = {
  depenses: "Dépenses",
  indicateurs: "Indicateurs",
  modifier: "Modifier le chantier",
  ouvriers: "Ouvriers affectés",
  situations: "Situations",
  taches: "Tâches",
};
