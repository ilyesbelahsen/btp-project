import { z } from "zod";
import { api } from "@/services/api";
import {
  FournisseurDocumentUploadSchema,
  FournisseurSchema,
} from "@/features/fournisseur/schemas";
import type {
  CreateFournisseurDocumentDto,
  CreateFournisseurDto,
  Fournisseur,
  FournisseurDocumentUpload,
  FournisseurType,
} from "@/features/fournisseur/types";

export const fournisseurService = {
  findOne: async (id: string): Promise<Fournisseur> => {
    const { data } = await api.get(`/fournisseurs/${id}`);
    return FournisseurSchema.parse(data);
  },

  findByType: async (type: FournisseurType): Promise<Fournisseur[]> => {
    const { data } = await api.get("/fournisseurs", { params: { type } });
    return z.array(FournisseurSchema).parse(data);
  },

  create: async (dto: CreateFournisseurDto): Promise<Fournisseur> => {
    const { data } = await api.post("/fournisseurs", dto);
    return FournisseurSchema.parse(data);
  },

  uploadDocument: async (
    fournisseurId: string,
    dto: CreateFournisseurDocumentDto,
  ): Promise<FournisseurDocumentUpload> => {
    const formData = new FormData();
    formData.append("type", dto.type);
    formData.append("file", dto.file);
    const { data } = await api.post(
      `/fournisseurs/${fournisseurId}/documents`,
      formData,
    );
    return FournisseurDocumentUploadSchema.parse(data);
  },
};
