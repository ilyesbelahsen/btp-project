import type { Situation } from "@/features/facturation/types";

type PaymentStatus = {
  label: string;
  className: string;
};

const SITUATION_STATUS_LABELS: Record<Situation["statut"], string> = {
  BROUILLON: "Brouillon",
  SOUMISE: "À valider",
  VALIDEE: "Validée",
  A_CORRIGER: "À corriger",
  REFUSEE: "Refusée",
};

export function getSituationStatusLabel(
  status: Situation["statut"],
): string {
  return SITUATION_STATUS_LABELS[status];
}

export function getSituationStatusClass(
  status: Situation["statut"],
): string {
  if (status === "VALIDEE") return "bg-emerald-50 text-emerald-800";
  if (status === "SOUMISE") return "bg-blue-50 text-blue-800";
  if (status === "A_CORRIGER") return "bg-amber-50 text-amber-800";
  if (status === "REFUSEE") return "bg-red-50 text-red-800";
  return "bg-[#ECEBE5] text-[#41443D]";
}

export function getInvoicePaymentStatus(
  facture: NonNullable<Situation["facture"]>,
): PaymentStatus {
  if (facture.statut === "ANNULEE") {
    return { label: "Annulée", className: "bg-red-50 text-red-800" };
  }
  if (
    facture.statut === "ENCAISSEE" ||
    (facture.montantNetAPayer > 0 &&
      facture.montantEncaisse >= facture.montantNetAPayer)
  ) {
    return { label: "Encaissée", className: "bg-emerald-50 text-emerald-800" };
  }
  if (facture.statut === "EN_RETARD") {
    return { label: "En retard", className: "bg-red-50 text-red-800" };
  }
  if (
    facture.statut === "PARTIELLEMENT_ENCAISSEE" ||
    facture.montantEncaisse > 0
  ) {
    return {
      label: "Partiellement encaissée",
      className: "bg-blue-50 text-blue-800",
    };
  }
  if (facture.statut === "ENVOYEE") {
    return { label: "À encaisser", className: "bg-amber-50 text-amber-900" };
  }
  if (facture.statut === "ETABLIE") {
    return { label: "À envoyer", className: "bg-[#ECEBE5] text-[#41443D]" };
  }
  return { label: "Brouillon", className: "bg-[#ECEBE5] text-[#41443D]" };
}
