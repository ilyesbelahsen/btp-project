import axios from "axios";
import type {
  CompanyProfile,
  CompanyProfileFormValues,
  UpdateCompanyProfileDto,
} from "@/features/company/schemas";

export function toFormValues(profile: CompanyProfile): CompanyProfileFormValues {
  return {
    name: profile.name,
    legalName: profile.legalName ?? "",
    legalForm: profile.legalForm ?? "",
    siret: profile.siret ?? "",
    vatNumber: profile.vatNumber ?? "",
    address: profile.address ?? "",
    addressComplement: profile.addressComplement ?? "",
    postalCode: profile.postalCode ?? "",
    city: profile.city ?? "",
    phone: profile.phone ?? "",
    email: profile.email ?? "",
    website: profile.website ?? "",
  };
}

export function toUpdateDto(
  values: CompanyProfileFormValues,
): UpdateCompanyProfileDto {
  return {
    name: values.name,
    legalName: values.legalName || null,
    legalForm: values.legalForm || null,
    siret: values.siret || null,
    vatNumber: values.vatNumber || null,
    address: values.address || null,
    addressComplement: values.addressComplement || null,
    postalCode: values.postalCode || null,
    city: values.city || null,
    phone: values.phone || null,
    email: values.email || null,
    website: values.website || null,
  };
}

export function apiErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (message) return message;
  }
  return "L’enregistrement a échoué. Vérifiez les informations et réessayez.";
}
