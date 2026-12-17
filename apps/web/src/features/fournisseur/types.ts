export type FournisseurType = "MATERIAUX" | "SOUS_TRAITANCE";

export type Fournisseur = {
  id: string;
  name: string;
  type: FournisseurType;
  companyName: string | null;
  commercialFirstName: string | null;
  commercialLastName: string | null;
  commercialPhone: string | null;
  commercialEmail: string | null;
  fonction: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  documents?: FournisseurDocument[];
};

export type CreateFournisseurDto = {
  type: FournisseurType;
  companyName?: string;
  commercialFirstName?: string;
  commercialLastName?: string;
  commercialPhone?: string;
  commercialEmail?: string;
  fonction?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
};

export type FournisseurDocumentType = "URSSAF" | "ASSURANCE_CIVILE";

export type FournisseurDocument = {
  id: string;
  type: FournisseurDocumentType;
  fileName: string;
  uploadedAt: string;
  downloadUrl: string;
};

export type FournisseurDocumentUpload = Omit<
  FournisseurDocument,
  "downloadUrl"
>;

export type CreateFournisseurDocumentDto = {
  type: FournisseurDocumentType;
  file: File;
};

export const FOURNISSEUR_TYPE_LABELS: Record<FournisseurType, string> = {
  MATERIAUX: "Fournisseur de matériaux",
  SOUS_TRAITANCE: "Sous-traitant",
};

export const FOURNISSEUR_DOCUMENT_TYPE_LABELS: Record<
  FournisseurDocumentType,
  string
> = {
  URSSAF: "Attestation URSSAF",
  ASSURANCE_CIVILE: "Assurance responsabilité civile",
};
