import { z } from "zod";
import { api } from "@/services/api";
import {
  NOTE_FRAIS_CATEGORIES,
  NOTE_FRAIS_STATUTS,
  type ControleNoteFraisDto,
  type CreateNoteFraisDto,
  type NoteFrais,
} from "@/features/note-frais/types";

const NoteFraisUtilisateurSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
});

const NoteFraisSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  chantierId: z.string(),
  declarantId: z.string(),
  categorie: z.enum(NOTE_FRAIS_CATEGORIES),
  montant: z.number(),
  description: z.string(),
  date: z.string(),
  statut: z.enum(NOTE_FRAIS_STATUTS),
  motifRejet: z.string().nullable(),
  traiteeAt: z.string().nullable(),
  dateRemboursement: z.string().nullable(),
  createdAt: z.string(),
  chantier: z.object({ id: z.string(), name: z.string() }),
  declarant: NoteFraisUtilisateurSchema,
  traiteePar: NoteFraisUtilisateurSchema.nullable(),
  rembourseePar: NoteFraisUtilisateurSchema.nullable(),
  historique: z.array(
    z.object({
      id: z.string(),
      statut: z.enum(NOTE_FRAIS_STATUTS),
      motif: z.string().nullable(),
      createdAt: z.string(),
      auteur: NoteFraisUtilisateurSchema,
    }),
  ),
});

export const noteFraisService = {
  findAll: async (chantierId?: string): Promise<NoteFrais[]> => {
    const { data } = await api.get("/notes-de-frais", {
      params: chantierId ? { chantierId } : undefined,
    });
    return z.array(NoteFraisSchema).parse(data);
  },

  create: async (dto: CreateNoteFraisDto): Promise<NoteFrais> => {
    const { data } = await api.post("/notes-de-frais", dto);
    return NoteFraisSchema.parse(data);
  },

  controler: async (
    id: string,
    dto: ControleNoteFraisDto,
  ): Promise<NoteFrais> => {
    const { data } = await api.patch(`/notes-de-frais/${id}/controle`, dto);
    return NoteFraisSchema.parse(data);
  },

  rembourser: async (
    id: string,
    dateRemboursement: string,
  ): Promise<NoteFrais> => {
    const { data } = await api.patch(`/notes-de-frais/${id}/remboursement`, {
      dateRemboursement,
    });
    return NoteFraisSchema.parse(data);
  },
};
