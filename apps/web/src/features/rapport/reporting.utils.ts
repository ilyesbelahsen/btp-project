import type { ReportingPreset } from "@/features/rapport/reporting-navigation";
import type {
  FactureNonEncaissee,
  ReportingChantier,
} from "@/features/rapport/reporting.types";

export const reportingPresets: {
  value: ReportingPreset;
  label: string;
  description: string;
}[] = [
  { value: "semaine", label: "Cette semaine", description: "Depuis lundi" },
  { value: "mois", label: "Ce mois", description: "Depuis le 1er du mois" },
  { value: "annee", label: "Cette année", description: "Depuis le 1er janvier" },
  {
    value: "personnalisee",
    label: "Dates au choix",
    description: "Définir une période",
  },
];

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(value: string): string {
  const parsedDate = new Date(
    value.includes("T") ? value : `${value}T12:00:00`,
  );
  if (Number.isNaN(parsedDate.getTime())) return "Date invalide";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

export function getPresetDates(preset: ReportingPreset) {
  const today = new Date();
  const end = new Date(today);
  const start = new Date(today);
  if (preset === "semaine") {
    const day = start.getDay() || 7;
    start.setDate(start.getDate() - day + 1);
  } else if (preset === "mois") {
    start.setDate(1);
  } else if (preset === "annee") {
    start.setMonth(0, 1);
  }
  return {
    dateFrom: start.toISOString().slice(0, 10),
    dateTo: end.toISOString().slice(0, 10),
  };
}

export function statusLabel(status: string): string {
  return (
    {
      EN_COURS: "En cours",
      TERMINE: "Terminé",
      EN_PAUSE: "En pause",
      ANNULE: "Annulé",
    }[status] ?? status
  );
}

export function alertLabel(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "Dans les objectifs",
    attention: "À surveiller",
    critique: "Action requise",
  }[alert];
}

export function alertClass(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "bg-emerald-50 text-emerald-800",
    attention: "bg-amber-50 text-amber-800",
    critique: "bg-red-50 text-red-800",
  }[alert];
}

export function unpaidInvoiceStatusLabel(
  status: FactureNonEncaissee["statut"],
): string {
  return {
    ETABLIE: "Établie · en attente d’envoi",
    ENVOYEE: "En attente d’encaissement",
    PARTIELLEMENT_ENCAISSEE: "Règlement partiel",
    EN_RETARD: "En retard",
  }[status];
}
