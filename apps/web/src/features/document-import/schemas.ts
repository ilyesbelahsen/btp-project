import { z } from "zod";
import type {
  CreateChantierDto,
  TacheDevisInput,
} from "@/features/chantier/types";

export const DocumentDraftFieldSchema = <T extends z.ZodTypeAny>(
  valueSchema: T,
) =>
  z.object({
    state: z.enum(["TROUVE", "AMBIGU", "ABSENT"]),
    value: valueSchema.nullable(),
  });

const TaskDraftSchema = z.object({
  libelle: DocumentDraftFieldSchema(z.string()),
  prixVenduHT: DocumentDraftFieldSchema(z.number()),
  budgetMainOeuvre: DocumentDraftFieldSchema(z.number()),
  budgetMateriaux: DocumentDraftFieldSchema(z.number()),
});

const ReconciliationSchema = z.object({
  documents: z.array(
    z.object({
      id: z.string().uuid(),
      fileName: z.string(),
      contentType: z.string(),
    }),
  ),
  taskReviews: z.array(
    z.object({
      taskIndex: z.number().int().nonnegative(),
      sourceDocumentIds: z.array(z.string().uuid()),
      status: z.enum(["UNIQUE", "FUSIONNE", "DOUBLON_POTENTIEL"]),
      note: z.string().nullable(),
    }),
  ),
  notes: z.array(
    z.object({
      type: z.enum(["CONTRADICTION", "DOUBLON_POTENTIEL"]),
      message: z.string(),
      sourceDocumentIds: z.array(z.string().uuid()),
    }),
  ),
});

export const DocumentImportDraftSchema = z.discriminatedUnion("context", [
  z.object({
    context: z.literal("CREATION_CHANTIER"),
    chantier: z.object({
      name: DocumentDraftFieldSchema(z.string()),
      address: DocumentDraftFieldSchema(z.string()),
      client: DocumentDraftFieldSchema(z.string()),
      budgetMainOeuvre: DocumentDraftFieldSchema(z.number()),
      budgetMateriaux: DocumentDraftFieldSchema(z.number()),
      prixVenteHT: DocumentDraftFieldSchema(z.number()),
      coefficient: DocumentDraftFieldSchema(z.number()),
      zoneCategorie: DocumentDraftFieldSchema(z.number()),
      startDate: DocumentDraftFieldSchema(z.string()),
      endDate: DocumentDraftFieldSchema(z.string()),
    }),
    taches: z.array(TaskDraftSchema),
    reconciliation: ReconciliationSchema.optional(),
  }),
  z.object({
    context: z.literal("TACHES"),
    taches: z.array(TaskDraftSchema),
  }),
  z.object({
    context: z.literal("DEPENSE"),
    depense: z.object({
      date: DocumentDraftFieldSchema(z.string()),
      montantHT: DocumentDraftFieldSchema(z.number()),
      montantType: DocumentDraftFieldSchema(z.enum(["HT", "TTC", "INCONNU"])),
      description: DocumentDraftFieldSchema(z.string()),
      fournisseur: DocumentDraftFieldSchema(z.string()),
      categorie: DocumentDraftFieldSchema(
        z.enum(["MATERIEL", "SOUS_TRAITANCE"]),
      ),
    }),
  }),
]);

export const DocumentImportSchema = z.object({
  id: z.string().uuid(),
  context: z.enum(["CREATION_CHANTIER", "TACHES", "DEPENSE"]),
  chantierId: z.string().nullable(),
  fileName: z.string(),
  contentType: z.string(),
  status: z.enum([
    "EN_ATTENTE",
    "EN_COURS",
    "A_VERIFIER",
    "CONFIRME",
    "ECHEC",
    "EXPIRE",
  ]),
  draft: z.unknown().nullable(),
  errorCode: z.string().nullable(),
  confirmedEntityId: z.string().nullable(),
  expiresAt: z.string(),
  createdAt: z.string(),
});

export type DocumentImportContext = "CREATION_CHANTIER" | "TACHES" | "DEPENSE";
export type DocumentDraftField<T> = {
  state: "TROUVE" | "AMBIGU" | "ABSENT";
  value: T | null;
};
export type DocumentImportDraft = z.infer<typeof DocumentImportDraftSchema>;
export type DocumentImport = z.infer<typeof DocumentImportSchema>;
export type DocumentImportConfirmation = {
  chantier?: CreateChantierDto;
  taches?: TacheDevisInput[];
  depense?: {
    tacheId: string;
    categorie: "MATERIEL" | "SOUS_TRAITANCE";
    montant: number;
    date: string;
    fournisseurId: string;
    description?: string;
  };
};
