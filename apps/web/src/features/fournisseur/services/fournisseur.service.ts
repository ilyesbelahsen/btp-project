import { z } from "zod";
import { api } from "@/services/api";
import { FournisseurSchema } from "@/features/fournisseur/schemas";
import type {
  CreateFournisseurDto,
  Fournisseur,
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
};
