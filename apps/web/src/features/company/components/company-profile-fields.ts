import type { CompanyProfileFormValues } from "@/features/company/schemas";

export type CompanyField = {
  name: keyof CompanyProfileFormValues;
  label: string;
  type?: "text" | "email" | "tel" | "url";
  required?: boolean;
};

export const IDENTITY_FIELDS: CompanyField[] = [
  { name: "name", label: "Nom affiché", required: true },
  { name: "legalName", label: "Raison sociale" },
  { name: "legalForm", label: "Forme juridique" },
  { name: "siret", label: "SIRET" },
  { name: "vatNumber", label: "N° de TVA intracommunautaire" },
];

export const CONTACT_FIELDS: CompanyField[] = [
  { name: "address", label: "Adresse" },
  { name: "addressComplement", label: "Complément d’adresse" },
  { name: "postalCode", label: "Code postal" },
  { name: "city", label: "Ville" },
  { name: "phone", label: "Téléphone", type: "tel" },
  { name: "email", label: "E-mail", type: "email" },
  { name: "website", label: "Site internet", type: "url" },
];
