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

export type FactureImpayeeReporting = {
  id: string;
  chantierId: string;
  chantierName: string;
  type: "SITUATION" | "RETOUR_GARANTIE";
  numero: string | null;
  statut:
    | "ETABLIE"
    | "ENVOYEE"
    | "PARTIELLEMENT_ENCAISSEE"
    | "EN_RETARD";
  dateEmission: string | null;
  dateEcheance: string | null;
  montantTTC: number;
  montantNetAPayer: number;
  montantEncaisse: number;
  montantRestant: number;
};

export type RetourGarantieAFacturer = {
  id: string;
  name: string;
  tauxRetenueGarantie: number;
  avancementMax: number;
  montantHT: number;
};

export type ReportingGlobal = {
  dateFrom: string;
  dateTo: string;
  chantierId: string | null;
  totalEntrees: number;
  facturesImpayees: FactureImpayeeReporting[];
  retoursGarantieAFacturer: RetourGarantieAFacturer[];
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
