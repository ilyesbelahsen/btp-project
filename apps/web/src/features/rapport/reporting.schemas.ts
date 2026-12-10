import { z } from "zod";

const ReportingSerieSchema = z.object({
  date: z.string(),
  entrees: z.number(),
  sorties: z.number(),
  soldeCumule: z.number(),
});

const ReportingChantierSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(),
  startDate: z.string(),
  endDate: z.string().nullable(),
  budgetTotal: z.number(),
  prixVenteHT: z.number(),
  coutMainOeuvre: z.number(),
  coutSousTraitance: z.number(),
  coutMateriaux: z.number(),
  coutAutres: z.number(),
  coutTotal: z.number(),
  margeEstimee: z.number(),
  tauxMarge: z.number().nullable(),
  budgetConsomme: z.number().nullable(),
  alerte: z.enum(["ok", "attention", "critique"]),
});

const DepenseSousTraitanceAPayerSchema = z.object({
  id: z.string(),
  chantierId: z.string(),
  chantier: z.string(),
  fournisseur: z.string(),
  description: z.string(),
  date: z.string(),
  montant: z.number(),
});

const DepenseMateriauxAPayerSchema = z.object({
  fournisseurId: z.string().nullable(),
  fournisseur: z.string(),
  montant: z.number(),
  nombreDepenses: z.number(),
});

const FactureNonEncaisseeSchema = z.object({
  id: z.string(),
  situationId: z.string(),
  chantierId: z.string(),
  chantier: z.string(),
  numero: z.string().nullable(),
  statut: z.enum([
    "ETABLIE",
    "ENVOYEE",
    "PARTIELLEMENT_ENCAISSEE",
    "EN_RETARD",
  ]),
  dateEmission: z.string().nullable(),
  dateEcheance: z.string().nullable(),
  montantRestant: z.number(),
});

export const ReportingGlobalSchema = z.object({
  dateFrom: z.string(),
  dateTo: z.string(),
  chantierId: z.string().nullable(),
  totalEntrees: z.number(),
  repartitionEntrees: z.object({
    situations: z.number(),
    retoursGarantie: z.number(),
  }).optional(),
  totalSorties: z.number(),
  soldeNet: z.number(),
  coutMainOeuvre: z.number(),
  coutSousTraitance: z.number(),
  coutMateriaux: z.number(),
  coutAutres: z.number(),
  coutTotal: z.number(),
  budgetTotal: z.number(),
  prixVenteHT: z.number(),
  margeEstimee: z.number(),
  tauxMarge: z.number().nullable(),
  depensesAPayer: z.object({
    sousTraitance: z.array(DepenseSousTraitanceAPayerSchema),
    materiaux: z.array(DepenseMateriauxAPayerSchema),
  }),
  facturesNonEncaissees: z.array(FactureNonEncaisseeSchema),
  serie: z.array(ReportingSerieSchema),
  chantiers: z.array(ReportingChantierSchema),
});