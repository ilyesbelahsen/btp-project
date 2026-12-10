export type FournisseurType = "MATERIAUX" | "SOUS_TRAITANCE";

export type Fournisseur = {
  id: string;
  name: string;
  type: FournisseurType;
};

export type CreateFournisseurDto = {
  name: string;
  type: FournisseurType;
};

export const FOURNISSEUR_TYPE_LABELS: Record<FournisseurType, string> = {
  MATERIAUX: "Fournisseur de matériaux",
  SOUS_TRAITANCE: "Sous-traitant",
};
