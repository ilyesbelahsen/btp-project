import { z } from "zod";

const passwordField = z
  .string()
  .min(12, "Le mot de passe doit contenir au moins 12 caractères.")
  .max(72, "Le mot de passe ne peut pas dépasser 72 caractères.")
  .refine(
    (password) => new TextEncoder().encode(password).length <= 72,
    "Le mot de passe ne peut pas dépasser 72 octets.",
  );

export const ActivationSchema = z
  .object({
    password: passwordField,
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    message: "Les deux mots de passe doivent être identiques.",
    path: ["confirmation"],
  });

export type ActivationFormData = z.infer<typeof ActivationSchema>;
