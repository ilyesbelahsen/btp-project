import { z } from "zod";

const ReportingSerieSchema = z.object({
  date: z.string(),
  entrees: z.number(),
  sorties: z.number(),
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

export const ReportingGlobalSchema = z.object({
  dateFrom: z.string(),
  dateTo: z.string(),
  chantierId: z.string().nullable(),
  totalEntrees: z.number(),
  entreesParChantier: z
    .array(
      z.object({
        chantierId: z.string(),
        chantierName: z.string(),
        montant: z.number(),
      }),
    )
    .default([]),
  totalSorties: z.number(),
  coutMainOeuvre: z.number(),
  coutSousTraitance: z.number(),
  coutMateriaux: z.number(),
  coutAutres: z.number(),
  coutTotal: z.number(),
  budgetTotal: z.number(),
  prixVenteHT: z.number(),
  margeEstimee: z.number(),
  tauxMarge: z.number().nullable(),
  serie: z.array(ReportingSerieSchema),
  chantiers: z.array(ReportingChantierSchema),
});
