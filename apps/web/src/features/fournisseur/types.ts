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
  domaine: string | null;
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
  domaine?: string;
  fonction?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
};

export type FournisseurDocumentType = "URSSAF" | "ASSURANCE_CIVILE" | "AUTRE";

export type FournisseurDocument = {
  id: string;
  type: FournisseurDocumentType;
  customType: string | null;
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
  customType?: string;
  file: File;
};

export type UpdateFournisseurDocumentDto = {
  type: FournisseurDocumentType;
  customType?: string;
  file?: File;
};

export const FOURNISSEUR_TYPE_LABELS: Record<FournisseurType, string> = {
  MATERIAUX: "Fournisseur de matériaux",
  SOUS_TRAITANCE: "Sous-traitant",
};

export const FOURNISSEUR_DOCUMENT_TYPE_LABELS: Record<
  Exclude<FournisseurDocumentType, "AUTRE">,
  string
> = {
  URSSAF: "Attestation URSSAF",
  ASSURANCE_CIVILE: "Assurance responsabilité civile",
};
