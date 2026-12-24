export const situationKeys = {
  all: ["facturation", "situations"] as const,
  chantier: (chantierId: string) => ["facturation", "situations", chantierId] as const,
  retourGarantie: (chantierId: string) =>
    ["facturation", "retour-garantie", chantierId] as const,
  facture: (factureId: string) =>
    ["facturation", "facture", factureId] as const,
};
