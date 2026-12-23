import { z } from "zod";

export const CompanyProfileSchema = z.object({
  name: z.string(),
  legalName: z.string().nullable(),
  legalForm: z.string().nullable(),
  siret: z.string().nullable(),
  vatNumber: z.string().nullable(),
  address: z.string().nullable(),
  addressComplement: z.string().nullable(),
  postalCode: z.string().nullable(),
  city: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  website: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const optionalText = (max: number) =>
  z.string().trim().max(max, `Maximum ${max} caractères`);

export const CompanyProfileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom de l’entreprise est requis")
    .max(120, "Maximum 120 caractères"),
  legalName: optionalText(160),
  legalForm: optionalText(80),
  siret: optionalText(20),
  vatNumber: optionalText(30),
  address: optionalText(160),
  addressComplement: optionalText(160),
  postalCode: optionalText(12),
  city: optionalText(100),
  phone: optionalText(30),
  email: optionalText(160).refine(
    (email) =>
      email.length === 0 || z.string().email().safeParse(email).success,
    "Adresse e-mail invalide",
  ),
  website: optionalText(200),
});

export type CompanyProfile = z.infer<typeof CompanyProfileSchema>;
export type CompanyProfileFormValues = z.infer<typeof CompanyProfileFormSchema>;

export type UpdateCompanyProfileDto = {
  name: string;
  legalName: string | null;
  legalForm: string | null;
  siret: string | null;
  vatNumber: string | null;
  address: string | null;
  addressComplement: string | null;
  postalCode: string | null;
  city: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
};
