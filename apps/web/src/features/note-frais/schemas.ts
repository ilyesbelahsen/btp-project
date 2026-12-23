import { z } from "zod";
import { NOTE_FRAIS_CATEGORIES } from "@/features/note-frais/types";

export const CreateNoteFraisSchema = z.object({
  chantierId: z.string().uuid("Sélectionnez un chantier"),
  categorie: z.enum(NOTE_FRAIS_CATEGORIES, {
    required_error: "La catégorie est requise",
  }),
  montant: z
    .string()
    .min(1, "Le montant est requis")
    .regex(
      /^\d+(?:\.\d{1,2})?$/,
      "Saisissez un montant avec deux décimales maximum",
    )
    .transform((amount) => Number(amount))
    .refine((amount) => Number.isFinite(amount) && amount > 0, {
      message: "Le montant doit être supérieur à zéro",
    }),
  date: z
    .string()
    .min(1, "La date est requise")
    .refine((date) => !Number.isNaN(Date.parse(date)), {
      message: "La date est invalide",
    }),
  description: z
    .string()
    .trim()
    .min(1, "La description est requise")
    .max(500, "La description ne peut pas dépasser 500 caractères"),
});

export type CreateNoteFraisFormInput = z.input<typeof CreateNoteFraisSchema>;
export type CreateNoteFraisFormData = z.output<typeof CreateNoteFraisSchema>;
