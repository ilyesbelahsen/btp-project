export type ReportingSeriePoint = {
  date: string;
  entrees: number;
  sorties: number;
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

export type ReportingGlobal = {
  dateFrom: string;
  dateTo: string;
  chantierId: string | null;
  totalEntrees: number;
  entreesParChantier: Array<{
    chantierId: string;
    chantierName: string;
    montant: number;
  }>;
  totalSorties: number;
  coutMainOeuvre: number;
  coutSousTraitance: number;
  coutMateriaux: number;
  coutAutres: number;
  coutTotal: number;
  budgetTotal: number;
  prixVenteHT: number;
  margeEstimee: number;
  tauxMarge: number | null;
  serie: ReportingSeriePoint[];
  chantiers: ReportingChantier[];
};
