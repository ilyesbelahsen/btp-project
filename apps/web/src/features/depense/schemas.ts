import { z } from "zod";

export const CreateDepenseSchema = z.object({
  categorie: z.enum(["MATERIEL", "SOUS_TRAITANCE"], {
    required_error: "La catégorie est requise",
  }),
  tacheId: z.string().trim().min(1, "La tâche est requise"),
  fournisseurId: z.string().uuid("Sélectionnez un fournisseur ou un sous-traitant"),
  montant: z
    .string()
    .min(1, "Le montant est requis")
    .transform((v) => Number.parseFloat(v))
    .refine((v) => !Number.isNaN(v) && v > 0, {
      message: "Le montant doit être un nombre positif",
    }),
  date: z
    .string()
    .min(1, "La date est requise")
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: "La date est invalide",
    }),
  description: z
    .string()
    .max(500, "La description ne peut pas dépasser 500 caractères")
    .optional(),
});

export type CreateDepenseFormInput = z.input<typeof CreateDepenseSchema>;
export type CreateDepenseFormData = z.output<typeof CreateDepenseSchema>;
