import { z } from "zod";
import { api } from "@/services/api";
import {
  FournisseurSchema,
} from "@/features/fournisseur/schemas";
import { FournisseurDocumentUploadSchema } from "@/features/fournisseur/document-schemas";
import type {
  CreateFournisseurDocumentDto,
  CreateFournisseurDto,
  Fournisseur,
  FournisseurDocumentUpload,
  FournisseurType,
  UpdateFournisseurDocumentDto,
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

  update: async (
    fournisseurId: string,
    dto: CreateFournisseurDto,
  ): Promise<Fournisseur> => {
    const { data } = await api.patch(`/fournisseurs/${fournisseurId}`, dto);
    return FournisseurSchema.parse(data);
  },

  uploadDocument: async (
    fournisseurId: string,
    dto: CreateFournisseurDocumentDto,
  ): Promise<FournisseurDocumentUpload> => {
    const formData = new FormData();
    formData.append("type", dto.type);
    if (dto.customType) formData.append("customType", dto.customType);
    formData.append("file", dto.file);
    const { data } = await api.post(
      `/fournisseurs/${fournisseurId}/documents`,
      formData,
      { headers: { "Content-Type": undefined } },
    );
    return FournisseurDocumentUploadSchema.parse(data);
  },

  updateDocument: async (
    fournisseurId: string,
    documentId: string,
    dto: UpdateFournisseurDocumentDto,
  ): Promise<FournisseurDocumentUpload> => {
    const formData = new FormData();
    formData.append("type", dto.type);
    if (dto.customType) formData.append("customType", dto.customType);
    if (dto.file) formData.append("file", dto.file);
    const { data } = await api.patch(
      `/fournisseurs/${fournisseurId}/documents/${documentId}`,
      formData,
      { headers: { "Content-Type": undefined } },
    );
    return FournisseurDocumentUploadSchema.parse(data);
  },

  deleteDocument: async (fournisseurId: string, documentId: string) => {
    await api.delete(`/fournisseurs/${fournisseurId}/documents/${documentId}`);
  },

  delete: async (fournisseurId: string) => {
    await api.delete(`/fournisseurs/${fournisseurId}`);
  },
};
