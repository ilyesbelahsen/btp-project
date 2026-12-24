export const NOTE_FRAIS_CATEGORIES = [
  "TRANSPORT",
  "REPAS",
  "HEBERGEMENT",
  "MATERIEL",
  "AUTRE",
] as const;

export type NoteFraisCategorie = (typeof NOTE_FRAIS_CATEGORIES)[number];

export const NOTE_FRAIS_STATUTS = [
  "EN_ATTENTE",
  "ACCEPTEE",
  "REJETEE",
  "REMBOURSEE",
] as const;

export type NoteFraisStatut = (typeof NOTE_FRAIS_STATUTS)[number];

export const NOTE_FRAIS_CATEGORIE_LABELS: Record<
  NoteFraisCategorie,
  string
> = {
  TRANSPORT: "Transport",
  REPAS: "Repas",
  HEBERGEMENT: "Hébergement",
  MATERIEL: "Matériel",
  AUTRE: "Autre",
};

export const NOTE_FRAIS_STATUT_LABELS: Record<NoteFraisStatut, string> = {
  EN_ATTENTE: "À valider",
  ACCEPTEE: "Validée — à rembourser",
  REJETEE: "Rejetée",
  REMBOURSEE: "Remboursée",
};

export type NoteFraisUtilisateur = {
  id: string;
  firstName: string;
  lastName: string;
};

export type NoteFraisHistorique = {
  id: string;
  statut: NoteFraisStatut;
  motif: string | null;
  createdAt: string;
  auteur: NoteFraisUtilisateur;
};

export type NoteFrais = {
  id: string;
  companyId: string;
  chantierId: string;
  declarantId: string;
  categorie: NoteFraisCategorie;
  montant: number;
  description: string;
  date: string;
  statut: NoteFraisStatut;
  motifRejet: string | null;
  traiteeAt: string | null;
  dateRemboursement: string | null;
  createdAt: string;
  chantier: { id: string; name: string };
  declarant: NoteFraisUtilisateur;
  traiteePar: NoteFraisUtilisateur | null;
  rembourseePar: NoteFraisUtilisateur | null;
  historique: NoteFraisHistorique[];
  justificatif: {
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
    downloadUrl: string;
  } | null;
};

export type CreateNoteFraisDto = {
  chantierId: string;
  categorie: NoteFraisCategorie;
  montant: number;
  date: string;
  description: string;
  justificatif: File;
};

export type ControleNoteFraisDto = {
  statut: "ACCEPTEE" | "REJETEE";
  motifRejet?: string;
};
