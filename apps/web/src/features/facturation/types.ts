export type SituationStatut =
  | "BROUILLON"
  | "SOUMISE"
  | "VALIDEE"
  | "A_CORRIGER"
  | "REFUSEE";

export type FactureStatut =
  | "BROUILLON"
  | "ETABLIE"
  | "ENVOYEE"
  | "PARTIELLEMENT_ENCAISSEE"
  | "ENCAISSEE"
  | "EN_RETARD"
  | "ANNULEE";

export type SituationLigne = {
  id: string;
  tacheId: string;
  tache: { libelle: string };
  avancementMois: number;
  avancementCumule: number;
  montantVenduHT: number;
  montantCumuleRealiseHT: number;
  montantDejaFactureHT: number;
  montantFacturableHT: number;
  commentaire: string | null;
};

export type Encaissement = {
  id: string;
  montant: number;
  date: string;
  reference: string | null;
  commentaire: string | null;
};

export type Facture = {
  id: string;
  numero: string | null;
  statut: FactureStatut;
  dateEmission: string | null;
  dateEcheance: string | null;
  montantHT: number;
  tauxTva: number;
  montantTva: number;
  montantTTC: number;
  retenueGarantie: number;
  montantNetAPayer: number;
  montantEncaisse: number;
  dateDernierEncaissement: string | null;
  motif: string | null;
  encaissements: Encaissement[];
};

export type Situation = {
  id: string;
  chantierId: string;
  periode: string;
  statut: SituationStatut;
  commentaire: string | null;
  motifCorrection: string | null;
  submittedAt: string | null;
  validatedAt: string | null;
  totalVenduHT: number;
  montantCumuleRealiseHT: number;
  montantFacturableHT: number;
  avancementGlobal: number;
  lignes: SituationLigne[];
  facture: Facture | null;
};

export type SituationLigneInput = {
  tacheId: string;
  avancementCumule: number;
  commentaire?: string;
};
