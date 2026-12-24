import type {
  CreateFournisseurFormData,
  CreateFournisseurFormInput,
} from "@/features/fournisseur/schemas";
import type {
  CreateFournisseurDto,
  Fournisseur,
} from "@/features/fournisseur/types";

export function emptyContactForm(): CreateFournisseurFormInput {
  return {
    companyName: "",
    commercialFirstName: "",
    commercialLastName: "",
    commercialPhone: "",
    commercialEmail: "",
    domaine: "",
    fonction: "",
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    type: "MATERIAUX",
  };
}

export function getContactFormValues(
  fournisseur: Fournisseur,
): CreateFournisseurFormInput {
  return {
    companyName: fournisseur.companyName ?? "",
    commercialFirstName: fournisseur.commercialFirstName ?? "",
    commercialLastName: fournisseur.commercialLastName ?? "",
    commercialPhone: fournisseur.commercialPhone ?? "",
    commercialEmail: fournisseur.commercialEmail ?? "",
    domaine: fournisseur.domaine ?? "",
    fonction: fournisseur.fonction ?? "",
    firstName: fournisseur.firstName ?? "",
    lastName: fournisseur.lastName ?? "",
    phone: fournisseur.phone ?? "",
    email: fournisseur.email ?? "",
    type: fournisseur.type,
  };
}

export function toFournisseurDto(
  values: CreateFournisseurFormData,
): CreateFournisseurDto {
  if (values.type === "MATERIAUX") {
    return {
      type: values.type,
      companyName: values.companyName,
      commercialFirstName: values.commercialFirstName,
      commercialLastName: values.commercialLastName,
      commercialPhone: values.commercialPhone || undefined,
      commercialEmail: values.commercialEmail || undefined,
      domaine: values.domaine || undefined,
    };
  }
  return {
    type: values.type,
    firstName: values.firstName,
    lastName: values.lastName,
    fonction: values.fonction || undefined,
    phone: values.phone || undefined,
    email: values.email || undefined,
  };
}
