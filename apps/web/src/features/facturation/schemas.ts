import { z } from "zod";

const EncaissementSchema = z.object({
  id: z.string(),
  montant: z.number(),
  date: z.string(),
  reference: z.string().nullable(),
  commentaire: z.string().nullable(),
});

export const FactureSchema = z.object({
  id: z.string(),
  chantierId: z.string().nullable(),
  createdById: z.string().nullable(),
  type: z.enum(["SITUATION", "RETOUR_GARANTIE"]),
  numero: z.string().nullable(),
  statut: z.enum([
    "BROUILLON",
    "ETABLIE",
    "ENVOYEE",
    "PARTIELLEMENT_ENCAISSEE",
    "ENCAISSEE",
    "EN_RETARD",
    "ANNULEE",
  ]),
  dateEmission: z.string().nullable(),
  dateEnvoi: z.string().nullable(),
  dateEcheance: z.string().nullable(),
  montantHT: z.number(),
  tauxTva: z.number(),
  montantTva: z.number(),
  montantTTC: z.number(),
  retenueGarantie: z.number(),
  montantNetAPayer: z.number(),
  montantEncaisse: z.number(),
  dateDernierEncaissement: z.string().nullable(),
  motif: z.string().nullable(),
  encaissements: z.array(EncaissementSchema),
});

export const FactureDetailSchema = FactureSchema.extend({
  situation: z
    .object({
      id: z.string(),
      chantierId: z.string(),
      periode: z.string(),
      chantier: z.object({ id: z.string(), name: z.string() }),
    })
    .nullable(),
  chantier: z.object({ id: z.string(), name: z.string() }).nullable(),
});

export const RetourGarantieStatusSchema = z.object({
  retenueGarantieActive: z.boolean(),
  tauxRetenueGarantie: z.number(),
  avancementMax: z.number(),
  montantHT: z.number(),
  eligible: z.boolean(),
  avancementGlobal: z.number(),
  taches: z.array(
    z.object({
      id: z.string(),
      libelle: z.string(),
      avancementCumule: z.number(),
    }),
  ),
  facture: FactureSchema.nullable(),
});

const SituationLigneSchema = z.object({
  id: z.string(),
  tacheId: z.string(),
  tache: z.object({ libelle: z.string() }),
  avancementMois: z.number(),
  avancementCumule: z.number(),
  montantVenduHT: z.number(),
  montantCumuleRealiseHT: z.number(),
  montantDejaFactureHT: z.number(),
  montantFacturableHT: z.number(),
  commentaire: z.string().nullable(),
});

export const SituationSchema = z.object({
  id: z.string(),
  chantierId: z.string(),
  periode: z.string(),
  statut: z.enum(["BROUILLON", "SOUMISE", "VALIDEE", "A_CORRIGER", "REFUSEE"]),
  commentaire: z.string().nullable(),
  motifCorrection: z.string().nullable(),
  submittedAt: z.string().nullable(),
  validatedAt: z.string().nullable(),
  totalVenduHT: z.number(),
  montantCumuleRealiseHT: z.number(),
  montantFacturableHT: z.number(),
  avancementGlobal: z.number(),
  lignes: z.array(SituationLigneSchema),
  facture: FactureSchema.nullable(),
});

export const SituationsSchema = z.array(SituationSchema);
