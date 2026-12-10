export type ReportingSeriePoint = {
  date: string;
  entrees: number;
  sorties: number;
  soldeCumule: number;
};

export type ReportingChantier = {
  id: string;
  name: string;
  status: string;
  startDate: string;
  endDate: string | null;
  budgetTotal: number;
  prixVenteHT: number;
  coutMainOeuvre: number;
  coutSousTraitance: number;
  coutMateriaux: number;
  coutAutres: number;
  coutTotal: number;
  margeEstimee: number;
  tauxMarge: number | null;
  budgetConsomme: number | null;
  alerte: "ok" | "attention" | "critique";
};

export type DepenseSousTraitanceAPayer = {
  id: string;
  chantierId: string;
  chantier: string;
  fournisseur: string;
  description: string;
  date: string;
  montant: number;
};

export type DepenseMateriauxAPayer = {
  fournisseurId: string | null;
  fournisseur: string;
  montant: number;
  nombreDepenses: number;
};

export type FactureNonEncaissee = {
  id: string;
  situationId: string;
  chantierId: string;
  chantier: string;
  numero: string | null;
  statut:
    | "ETABLIE"
    | "ENVOYEE"
    | "PARTIELLEMENT_ENCAISSEE"
    | "EN_RETARD";
  dateEmission: string | null;
  dateEcheance: string | null;
  montantRestant: number;
};

export type ReportingGlobal = {
  dateFrom: string;
  dateTo: string;
  chantierId: string | null;
  totalEntrees: number;
  repartitionEntrees?: {
    situations: number;
    retoursGarantie: number;
  };
  totalSorties: number;
  soldeNet: number;
  coutMainOeuvre: number;
  coutSousTraitance: number;
  coutMateriaux: number;
  coutAutres: number;
  coutTotal: number;
  budgetTotal: number;
  prixVenteHT: number;
  margeEstimee: number;
  tauxMarge: number | null;
  depensesAPayer: {
    sousTraitance: DepenseSousTraitanceAPayer[];
    materiaux: DepenseMateriauxAPayer[];
  };
  facturesNonEncaissees: FactureNonEncaissee[];
  serie: ReportingSeriePoint[];
  chantiers: ReportingChantier[];
};