import { api } from "@/services/api";
import {
  DocumentImportDraftSchema,
  DocumentImportSchema,
  type DocumentImport,
  type DocumentImportConfirmation,
  type DocumentImportContext,
} from "@/features/document-import/schemas";
import { z } from "zod";

const ConfirmationResultSchema = z.object({
  id: z.string().uuid(),
  status: z.literal("CONFIRME"),
  entityId: z.string().uuid(),
});

function parseCreatedImport(data: unknown) {
  const documentImport = DocumentImportSchema.parse(data);
  return {
    ...documentImport,
    draft: DocumentImportDraftSchema.parse(documentImport.draft),
  };
}

export const documentImportService = {
  create: async (
    context: DocumentImportContext,
    file: File,
    chantierId?: string,
    onUploadProgress?: (progressPercent: number) => void,
  ): Promise<
    DocumentImport & {
      draft: ReturnType<typeof DocumentImportDraftSchema.parse>;
    }
  > => {
    const formData = new FormData();
    formData.set("context", context);
    if (chantierId) formData.set("chantierId", chantierId);
    formData.set("file", file);

    const { data } = await api.post("/document-imports", formData, {
      headers: { "Content-Type": undefined },
      onUploadProgress: (event) => {
        if (event.total && onUploadProgress) {
          onUploadProgress(Math.floor((event.loaded / event.total) * 100));
        }
      },
    });
    return parseCreatedImport(data);
  },

  createBatch: async (
    files: File[],
    onUploadProgress?: (progressPercent: number) => void,
  ) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    const { data } = await api.post("/document-imports/batch", formData, {
      headers: { "Content-Type": undefined },
      onUploadProgress: (event) => {
        if (event.total && onUploadProgress) {
          onUploadProgress(Math.floor((event.loaded / event.total) * 100));
        }
      },
    });
    return parseCreatedImport(data);
  },

  confirm: async (id: string, confirmation: DocumentImportConfirmation) => {
    const { data } = await api.post(
      `/document-imports/${id}/confirm`,
      confirmation,
    );
    return ConfirmationResultSchema.parse(data);
  },

  abandon: async (id: string): Promise<void> => {
    await api.delete(`/document-imports/${id}`);
  },
};
