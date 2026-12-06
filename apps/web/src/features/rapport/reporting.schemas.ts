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

const FactureImpayeeSchema = z.object({
  id: z.string(),
  chantierId: z.string(),
  chantierName: z.string(),
  type: z.enum(["SITUATION", "RETOUR_GARANTIE"]),
  numero: z.string().nullable(),
  statut: z.enum([
    "ETABLIE",
    "ENVOYEE",
    "PARTIELLEMENT_ENCAISSEE",
    "EN_RETARD",
  ]),
  dateEmission: z.string().nullable(),
  dateEcheance: z.string().nullable(),
  montantTTC: z.number(),
  montantNetAPayer: z.number(),
  montantEncaisse: z.number(),
  montantRestant: z.number(),
});

const RetourGarantieAFacturerSchema = z.object({
  id: z.string(),
  name: z.string(),
  tauxRetenueGarantie: z.number(),
  avancementMax: z.number(),
  montantHT: z.number(),
});

export const ReportingGlobalSchema = z.object({
  dateFrom: z.string(),
  dateTo: z.string(),
  chantierId: z.string().nullable(),
  totalEntrees: z.number(),
  facturesImpayees: z.array(FactureImpayeeSchema),
  retoursGarantieAFacturer: z.array(RetourGarantieAFacturerSchema),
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
