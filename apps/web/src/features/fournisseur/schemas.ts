import { z } from "zod";

export const FournisseurSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  type: z.enum(["MATERIAUX", "SOUS_TRAITANCE"]),
});

export const CreateFournisseurSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom du fournisseur est requis")
    .max(160, "Le nom ne peut pas dépasser 160 caractères"),
  type: z.enum(["MATERIAUX", "SOUS_TRAITANCE"]),
});

export type CreateFournisseurFormInput = z.input<
  typeof CreateFournisseurSchema
>;
export type CreateFournisseurFormData = z.output<
  typeof CreateFournisseurSchema
>;
