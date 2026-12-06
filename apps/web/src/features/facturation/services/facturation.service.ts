import { api } from "@/services/api";
import {
  FactureSchema,
  RetourGarantieStatusSchema,
  SituationsSchema,
  SituationSchema,
} from "@/features/facturation/schemas";
import type {
  Situation,
  SituationLigneInput,
  Facture,
  RetourGarantieStatus,
} from "@/features/facturation/types";

const SituationActionSchema = SituationSchema.pick({ id: true, statut: true });

export const facturationService = {
  getRetourGarantie: async (
    chantierId: string,
  ): Promise<RetourGarantieStatus> => {
    const { data } = await api.get(
      `/facturation/chantiers/${chantierId}/retour-garantie`,
    );
    return RetourGarantieStatusSchema.parse(data);
  },

  createFactureRetourGarantie: async (
    chantierId: string,
    dto: {
      dateEmission: string;
      dateEncaissement?: string;
    },
  ): Promise<Facture> => {
    const { data } = await api.post(
      `/facturation/chantiers/${chantierId}/retour-garantie`,
      dto,
    );
    return FactureSchema.parse(data);
  },

  findByChantier: async (chantierId: string): Promise<Situation[]> => {
    const { data } = await api.get(
      `/facturation/chantiers/${chantierId}/situations`,
    );
    return SituationsSchema.parse(data);
  },

  create: async (
    chantierId: string,
    dto: {
      periode: string;
      lignes: SituationLigneInput[];
      commentaire?: string;
    },
  ): Promise<Situation> => {
    const { data } = await api.post(
      `/facturation/chantiers/${chantierId}/situations`,
      dto,
    );
    return SituationSchema.parse(data);
  },

  update: async (
    situationId: string,
    dto: { lignes: SituationLigneInput[]; commentaire?: string },
  ): Promise<Situation> => {
    const { data } = await api.patch(
      `/facturation/situations/${situationId}`,
      dto,
    );
    return SituationSchema.parse(data);
  },

  submit: async (
    situationId: string,
  ): Promise<Pick<Situation, "id" | "statut">> => {
    const { data } = await api.post(
      `/facturation/situations/${situationId}/soumettre`,
    );
    return SituationActionSchema.parse(data);
  },

  validate: async (
    situationId: string,
  ): Promise<Pick<Situation, "id" | "statut">> => {
    const { data } = await api.post(
      `/facturation/situations/${situationId}/valider`,
    );
    return SituationActionSchema.parse(data);
  },

  requestCorrection: async (
    situationId: string,
    motif: string,
  ): Promise<Pick<Situation, "id" | "statut">> => {
    const { data } = await api.post(
      `/facturation/situations/${situationId}/corriger`,
      { motif },
    );
    return SituationActionSchema.parse(data);
  },

  createFacture: async (
    situationId: string,
    dto: {
      numero?: string;
      dateEcheance?: string;
      tauxTva: number;
      retenueGarantie: number;
    },
  ): Promise<Facture> => {
    const { data } = await api.post(
      `/facturation/situations/${situationId}/facture`,
      dto,
    );
    return data as Facture;
  },

  updateFactureStatus: async (
    factureId: string,
    statut: "ENVOYEE" | "EN_RETARD" | "ANNULEE",
    motif?: string,
  ): Promise<Facture> => {
    const { data } = await api.patch(
      `/facturation/factures/${factureId}/statut`,
      { statut, motif },
    );
    return data as Facture;
  },

  addEncaissement: async (
    factureId: string,
    dto: { montant: number; date: string; reference?: string },
  ): Promise<Facture> => {
    const { data } = await api.post(
      `/facturation/factures/${factureId}/encaissements`,
      dto,
    );
    return data as Facture;
  },
};
