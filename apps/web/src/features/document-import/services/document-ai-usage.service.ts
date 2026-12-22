import { api } from "@/services/api";
import {
  DocumentAiUsageSchema,
  type DocumentAiUsage,
} from "@/features/document-import/usage-schema";

export const documentAiUsageService = {
  getCurrent: async (): Promise<DocumentAiUsage> => {
    const { data } = await api.get("/document-imports/usage");
    return DocumentAiUsageSchema.parse(data);
  },
};
