export type DepenseCategorie =
  | "MATERIEL"
  | "MAIN_OEUVRE"
  | "SOUS_TRAITANCE"
  | "TRANSPORT"
  | "AUTRE";

export type DepenseCategorieSaisie = "MATERIEL" | "SOUS_TRAITANCE";

export type DepenseStatutControle = "A_CONTROLER" | "ACCEPTEE" | "REJETEE";

export type DepenseStatutPaiement = "PAYEE" | "NON_PAYEE";

export const DEPENSE_STATUT_CONTROLE_LABELS: Record<
  DepenseStatutControle,
  string
> = {
  A_CONTROLER: "À contrôler",
  ACCEPTEE: "Acceptée",
  REJETEE: "Rejetée",
};

export const DEPENSE_CATEGORIE_LABELS: Record<DepenseCategorie, string> = {
  MATERIEL: "Matériaux",
  MAIN_OEUVRE: "Main d'œuvre",
  SOUS_TRAITANCE: "Sous-traitance",
  TRANSPORT: "Transport (historique)",
  AUTRE: "Autre frais (historique)",
};

// BR-C-009 : catégories proposées à la saisie d'une nouvelle dépense manuelle
export const DEPENSE_CATEGORIE_SAISIE: DepenseCategorieSaisie[] = [
  "MATERIEL",
  "SOUS_TRAITANCE",
];

export type Depense = {
  id: string;
  chantierId: string;
  companyId: string;
  tacheId: string | null;
  tacheLibelle: string | null;
  fournisseurId: string | null;
  categorie: DepenseCategorie;
  montant: number;
  description: string;
  fournisseur: string | null;
  statutControle: DepenseStatutControle;
  statutPaiement: DepenseStatutPaiement;
  datePaiement: string | null;
  motifRejet: string | null;
  controleeAt: string | null;
  controleeParId: string | null;
  date: string;
  createdAt: string;
};

export type CreateDepenseDto = {
  chantierId: string;
  tacheId: string;
  categorie: DepenseCategorieSaisie;
  fournisseurId: string;
  montant: number;
  date: string;
  description?: string;
};

export type ControleDepenseDto = {
  statut: DepenseStatutControle;
  motifRejet?: string;
};

export type UpdateDepensePaiementDto = {
  statut: DepenseStatutPaiement;
  datePaiement?: string;
};

export type DepenseControleHistorique = {
  id: string;
  depenseId: string;
  statut: DepenseStatutControle;
  motif: string | null;
  auteurId: string;
  createdAt: string;
  auteur: { id: string; firstName: string; lastName: string };
};
