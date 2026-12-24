import { z } from "zod";
import { NOTE_FRAIS_CATEGORIES } from "@/features/note-frais/types";

const MAX_JUSTIFICATIF_SIZE = 10 * 1024 * 1024;
const JUSTIFICATIF_CONTENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

const justificatifFileSchema = z
  .custom<File>(
    (file): file is File =>
      typeof File !== "undefined" && file instanceof File,
    { message: "Joignez une facture ou un reçu justificatif" },
  )
  .refine((file) => file.size > 0, "Le fichier est vide")
  .refine(
    (file) => file.size <= MAX_JUSTIFICATIF_SIZE,
    "Le justificatif ne peut pas dépasser 10 Mo",
  )
  .refine(
    (file) => JUSTIFICATIF_CONTENT_TYPES.includes(file.type),
    "Le justificatif doit être au format PDF, JPG ou PNG",
  );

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
  justificatif: z.preprocess(
    (fileList) =>
      typeof FileList !== "undefined" && fileList instanceof FileList
        ? (fileList.item(0) ?? undefined)
        : fileList,
    justificatifFileSchema,
  ),
});

export type CreateNoteFraisFormInput = z.input<typeof CreateNoteFraisSchema>;
export type CreateNoteFraisFormData = z.output<typeof CreateNoteFraisSchema>;
