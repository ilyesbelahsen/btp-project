import type { DocumentDraftField } from "@/features/document-import/schemas";

export type ImportedTask = {
  id: string;
  libelle: string;
  prixVenduHT: string;
  budgetMainOeuvre: string;
  budgetMateriaux: string;
  review?: {
    sourceDocumentIds: string[];
    status: "UNIQUE" | "FUSIONNE" | "DOUBLON_POTENTIEL";
    note: string | null;
  };
  states: {
    libelle: DocumentDraftField<string>["state"];
    prixVenduHT: DocumentDraftField<number>["state"];
    budgetMainOeuvre: DocumentDraftField<number>["state"];
    budgetMateriaux: DocumentDraftField<number>["state"];
  };
};

export type EditableImportedTaskField = keyof ImportedTask["states"];
