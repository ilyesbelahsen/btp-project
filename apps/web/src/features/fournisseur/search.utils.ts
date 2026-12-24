import type { Fournisseur } from "@/features/fournisseur/types";

export function filterFournisseursByValue(
  fournisseurs: Fournisseur[],
  query: string,
  getSearchValue: (fournisseur: Fournisseur) => string | null,
) {
  const normalizedQuery = normalizeSearchText(query.trim());
  if (!normalizedQuery) return fournisseurs;
  return fournisseurs.filter((fournisseur) =>
    normalizeSearchText(getSearchValue(fournisseur) ?? "").includes(
      normalizedQuery,
    ),
  );
}

export function normalizeSearchText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");
}
