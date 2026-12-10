"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { ArrowUpRight, Download, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useReporting } from "@/features/rapport/reporting.hooks";
import type {
  ReportingChantier,
  FactureNonEncaissee,
  ReportingGlobal,
} from "@/features/rapport/reporting.types";
import { cn } from "@/lib/utils";

type ReportingPreset = "semaine" | "mois" | "annee" | "personnalisee";

const reportingPresets: {
  value: ReportingPreset;
  label: string;
  description: string;
}[] = [
  {
    value: "semaine",
    label: "Cette semaine",
    description: "Depuis lundi",
  },
  {
    value: "mois",
    label: "Ce mois",
    description: "Depuis le 1er du mois",
  },
  {
    value: "annee",
    label: "Cette année",
    description: "Depuis le 1er janvier",
  },
  {
    value: "personnalisee",
    label: "Dates au choix",
    description: "Définir une période",
  },
];

function formatMoney(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string): string {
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

function dateValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getPresetDates(preset: ReportingPreset) {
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
  return { dateFrom: dateValue(start), dateTo: dateValue(end) };
}

function statusLabel(status: string): string {
  return {
    EN_COURS: "En cours",
    TERMINE: "Terminé",
    EN_PAUSE: "En pause",
    ANNULE: "Annulé",
  }[status] ?? status;
}

function alertLabel(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "Dans les objectifs",
    attention: "À surveiller",
    critique: "Action requise",
  }[alert];
}

function alertClass(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "bg-emerald-50 text-emerald-700",
    attention: "bg-amber-50 text-amber-700",
    critique: "bg-red-50 text-red-700",
  }[alert];
}

function ReportPdfDocument({ report }: { report: ReportingGlobal }) {
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>Rapport d&apos;activité BTP</Text>
        <Text style={pdfStyles.subtitle}>
          Du {formatDate(report.dateFrom)} au {formatDate(report.dateTo)}
        </Text>
        <View style={pdfStyles.kpis}>
          <Text style={pdfStyles.kpi}>Entrées: {formatMoney(report.totalEntrees)}</Text>
          <Text style={pdfStyles.kpi}>Sorties: {formatMoney(report.totalSorties)}</Text>
          <Text style={pdfStyles.kpi}>Solde net de la période: {formatMoney(report.soldeNet)}</Text>
        </View>
        <Text style={pdfStyles.section}>Répartition des entrées</Text>
        {report.repartitionEntrees ? (
          <>
            <Text style={pdfStyles.line}>
              Factures de situation: {formatMoney(report.repartitionEntrees.situations)}
            </Text>
            <Text style={pdfStyles.line}>
              Retours de garantie: {formatMoney(report.repartitionEntrees.retoursGarantie)}
            </Text>
          </>
        ) : (
          <Text style={pdfStyles.line}>
            Détail indisponible. Actualisez le reporting.
          </Text>
        )}
        <Text style={pdfStyles.section}>Répartition des sorties</Text>
        <Text style={pdfStyles.line}>Main-d&apos;œuvre interne: {formatMoney(report.coutMainOeuvre)}</Text>
        <Text style={pdfStyles.line}>Sous-traitance: {formatMoney(report.coutSousTraitance)}</Text>
        <Text style={pdfStyles.line}>Matériaux: {formatMoney(report.coutMateriaux)}</Text>
        <Text style={pdfStyles.line}>Autres dépenses: {formatMoney(report.coutAutres)}</Text>
        <Text style={pdfStyles.section}>Rentabilité</Text>
        <Text style={pdfStyles.line}>Prix de vente HT: {formatMoney(report.prixVenteHT)}</Text>
        <Text style={pdfStyles.line}>
          Marge estimée: {formatMoney(report.margeEstimee)} (
          {report.tauxMarge == null ? "-" : `${report.tauxMarge.toFixed(1)} %`})
        </Text>
        <Text style={pdfStyles.section}>Chantiers concernés</Text>
        {report.chantiers.map((chantier) => (
          <View key={chantier.id} style={pdfStyles.chantier}>
            <Text style={pdfStyles.chantierTitle}>
              {chantier.name} - {statusLabel(chantier.status)}
            </Text>
            <Text style={pdfStyles.line}>
              Période: {formatDate(chantier.startDate)} au {chantier.endDate ? formatDate(chantier.endDate) : "en cours"}
            </Text>
            <Text style={pdfStyles.line}>
              Main-d&apos;œuvre {formatMoney(chantier.coutMainOeuvre)} | Sous-traitance {formatMoney(chantier.coutSousTraitance)} | Matériaux {formatMoney(chantier.coutMateriaux)} | Total {formatMoney(chantier.coutTotal)}
            </Text>
            <Text style={pdfStyles.line}>
              Vente HT {formatMoney(chantier.prixVenteHT)} | Marge {formatMoney(chantier.margeEstimee)} | Budget consommé {chantier.budgetConsomme === null ? "-" : `${chantier.budgetConsomme.toFixed(1)} %`}
            </Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}

const pdfStyles = StyleSheet.create({
  page: { padding: 36, color: "#292524", fontSize: 10 },
  title: { fontSize: 22, marginBottom: 6, fontWeight: 700 },
  subtitle: { color: "#78716c", marginBottom: 20 },
  kpis: { flexDirection: "row", gap: 10, marginBottom: 18 },
  kpi: { backgroundColor: "#f5f5f4", padding: 10, flexGrow: 1 },
  section: { fontSize: 14, fontWeight: 700, marginTop: 14, marginBottom: 8 },
  line: { marginBottom: 4 },
  chantier: { borderBottom: "1 solid #d6d3d1", paddingBottom: 8, marginBottom: 8 },
  chantierTitle: { fontWeight: 700, marginBottom: 4 },
});

function Kpi({ label, value, tone = "neutral" }: { label: string; value: string; tone?: "neutral" | "positive" | "negative" }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">{label}</p>
      <p className={cn("mt-2 text-xl font-semibold tabular-nums", tone === "positive" && "text-emerald-700", tone === "negative" && "text-red-700")}>{value}</p>
    </div>
  );
}

function CostLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between border-b border-stone-100 py-2 text-sm last:border-0">
      <span className="text-stone-600">{label}</span>
      <span className="font-semibold tabular-nums text-stone-900">{formatMoney(value)}</span>
    </div>
  );
}

function ReportTable({ chantiers }: { chantiers: ReportingChantier[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white shadow-sm">
      <table className="w-full min-w-[1100px] text-sm">
        <thead className="bg-stone-100 text-left text-xs font-semibold uppercase tracking-wider text-stone-500">
          <tr>
            <th className="px-4 py-3">Chantier</th>
            <th className="px-4 py-3">Statut</th>
            <th className="px-4 py-3 text-right">Vente HT</th>
            <th className="px-4 py-3 text-right">Budget consommé</th>
            <th className="px-4 py-3 text-right">Main-d&apos;œuvre</th>
            <th className="px-4 py-3 text-right">Sous-traitance</th>
            <th className="px-4 py-3 text-right">Matériaux</th>
            <th className="px-4 py-3 text-right">Total</th>
            <th className="px-4 py-3">Alerte</th>
          </tr>
        </thead>
        <tbody>
          {chantiers.map((chantier) => (
            <tr key={chantier.id} className="border-t border-stone-100">
              <td className="px-4 py-3 font-medium text-stone-900">{chantier.name}</td>
              <td className="px-4 py-3 text-stone-600">{statusLabel(chantier.status)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.prixVenteHT)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{chantier.budgetConsomme === null ? "-" : `${chantier.budgetConsomme.toFixed(1)} %`}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.coutMainOeuvre)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.coutSousTraitance)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatMoney(chantier.coutMateriaux)}</td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatMoney(chantier.coutTotal)}</td>
              <td className="px-4 py-3"><span className={cn("inline-flex rounded-full px-2 py-1 text-xs font-semibold", alertClass(chantier.alerte))}>{alertLabel(chantier.alerte)}</span></td>
            </tr>
          ))}
          {!chantiers.length && (
            <tr><td colSpan={9} className="px-4 py-8 text-center text-stone-500">Aucun chantier sur cette période.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function PayablesSection({ report }: { report: ReportingGlobal }) {
  const { sousTraitance, materiaux } = report.depensesAPayer;

  return (
    <section aria-label="Factures à payer">
      <div className="mb-3">
        <h2 className="font-semibold text-stone-900">Factures à payer</h2>
        <p className="text-xs text-stone-500">
          Sous-traitance par chantier et matériaux regroupés par fournisseur.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-medium text-stone-800">
            Sous-traitance par chantier
          </h3>
          {sousTraitance.length ? (
            <ul className="divide-y divide-stone-100">
              {sousTraitance.map((depense) => (
                <li
                  key={depense.id}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-900">
                      {depense.chantier}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {depense.fournisseur}
                      {depense.description ? ` · ${depense.description}` : ""}
                    </p>
                    <p className="text-xs text-stone-400">
                      {formatDate(depense.date)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-semibold tabular-nums text-stone-900">
                      {formatMoney(depense.montant)}
                    </span>
                    <Link
                      href={`/dashboard/chantiers/${depense.chantierId}/depenses#depense-${depense.id}`}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2 py-1 text-xs font-medium text-orange-800 hover:bg-orange-50"
                      aria-label={`Voir plus : ${depense.description || depense.fournisseur}`}
                    >
                      Voir plus <ArrowUpRight aria-hidden="true" className="size-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone-500">
              Aucune dépense de sous-traitance à payer.
            </p>
          )}
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-medium text-stone-800">
            Matériaux par fournisseur
          </h3>
          {materiaux.length ? (
            <ul className="divide-y divide-stone-100">
              {materiaux.map((groupe) => (
                <li
                  key={groupe.fournisseurId ?? groupe.fournisseur}
                  className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-stone-900">
                      {groupe.fournisseur}
                    </p>
                    <p className="text-xs text-stone-500">
                      {groupe.nombreDepenses} dépense
                      {groupe.nombreDepenses === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-semibold tabular-nums text-stone-900">
                      {formatMoney(groupe.montant)}
                    </span>
                    <Link
                      href={
                        groupe.fournisseurId
                          ? `/dashboard/contacts/${groupe.fournisseurId}`
                          : "/dashboard/contacts"
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2 py-1 text-xs font-medium text-orange-800 hover:bg-orange-50"
                      aria-label={`Voir plus : ${groupe.fournisseur}`}
                    >
                      Voir plus <ArrowUpRight aria-hidden="true" className="size-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone-500">
              Aucune dépense de matériaux à payer.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function unpaidInvoiceStatusLabel(status: FactureNonEncaissee["statut"]) {
  return {
    ETABLIE: "Établie · en attente d’envoi",
    ENVOYEE: "En attente d’encaissement",
    PARTIELLEMENT_ENCAISSEE: "Règlement partiel",
    EN_RETARD: "En retard",
  }[status];
}

function UnpaidInvoicesSection({ report }: { report: ReportingGlobal }) {
  const { facturesNonEncaissees } = report;

  return (
    <section aria-label="Factures non encaissées">
      <div className="mb-3">
        <h2 className="font-semibold text-stone-900">
          Factures non encaissées
        </h2>
        <p className="text-xs text-stone-500">
          Factures de situations envoyées ou en attente de règlement.
        </p>
      </div>
      <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
        {facturesNonEncaissees.length ? (
          <ul className="divide-y divide-stone-100">
            {facturesNonEncaissees.map((facture) => (
              <li
                key={facture.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-stone-900">
                    {facture.numero
                      ? `Facture ${facture.numero}`
                      : `Facture · ${facture.chantier}`}
                  </p>
                  <p className="text-xs text-stone-500">
                    {facture.chantier} ·{" "}
                    {unpaidInvoiceStatusLabel(facture.statut)}
                  </p>
                  <p className="text-xs text-stone-400">
                    Échéance :{" "}
                    {facture.dateEcheance
                      ? formatDate(facture.dateEcheance)
                      : "Non définie"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums text-stone-900">
                    {formatMoney(facture.montantRestant)}
                  </span>
                  <Link
                    href={`/dashboard/factures/${facture.id}`}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2 py-1 text-xs font-medium text-orange-800 hover:bg-orange-50"
                    aria-label={`Voir plus : facture ${facture.numero ?? facture.id}`}
                  >
                    Voir plus <ArrowUpRight aria-hidden="true" className="size-3" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-stone-500">
            Aucune facture non encaissée.
          </p>
        )}
      </div>
    </section>
  );
}

export function ReportingPage() {
  const initialDates = getPresetDates("mois");
  const [preset, setPreset] = useState<ReportingPreset>("mois");
  const [dateFrom, setDateFrom] = useState(initialDates.dateFrom);
  const [dateTo, setDateTo] = useState(initialDates.dateTo);
  const [chantierId, setChantierId] = useState("all");
  const [exporting, setExporting] = useState(false);
  const periode = useMemo(() => ({ dateFrom, dateTo, ...(chantierId !== "all" ? { chantierId } : {}) }), [chantierId, dateFrom, dateTo]);
  const { data: report, isLoading, isError } = useReporting(periode);

  const changePreset = (value: ReportingPreset) => {
    setPreset(value);
    if (value !== "personnalisee") {
      const dates = getPresetDates(value);
      setDateFrom(dates.dateFrom);
      setDateTo(dates.dateTo);
    }
  };

  const exportPdf = async () => {
    if (!report) return;
    setExporting(true);
    try {
      const blob = await pdf(<ReportPdfDocument report={report} />).toBlob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `rapport_${report.dateFrom}_${report.dateTo}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-50/70 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">Pilotage financier</p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-950">Reporting entreprise</h1>
            <p className="mt-1.5 text-sm text-stone-500">Encaissements, dépenses et activité des chantiers sur la période sélectionnée.</p>
          </div>
          <Button variant="outline" onClick={() => void exportPdf()} disabled={!report || exporting}>
            <Download /> {exporting ? "Génération..." : "Exporter le PDF"}
          </Button>
        </div>

        <section
          className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm"
          aria-label="Filtres du reporting"
        >
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-semibold text-stone-900">
              Période du rapport
            </h2>
            <p className="text-xs text-stone-500">
              Choisissez une période rapide ou définissez vos propres dates.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {reportingPresets.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={preset === option.value}
                onClick={() => changePreset(option.value)}
                className={cn(
                  "flex min-h-16 flex-col items-start justify-center rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2",
                  preset === option.value
                    ? "border-orange-600 bg-orange-50 text-orange-900"
                    : "border-stone-200 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50",
                )}
              >
                <span className="text-sm font-medium">{option.label}</span>
                <span
                  className={cn(
                    "mt-0.5 text-xs",
                    preset === option.value
                      ? "text-orange-800"
                      : "text-stone-500",
                  )}
                >
                  {option.description}
                </span>
              </button>
            ))}
          </div>

          {preset === "personnalisee" && (
            <div className="mt-4 grid gap-3 rounded-md bg-stone-50 p-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-stone-600">
                Date de début
                <Input
                  type="date"
                  className="mt-1 bg-white"
                  value={dateFrom}
                  max={dateTo}
                  onChange={(event) => setDateFrom(event.target.value)}
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Date de fin
                <Input
                  type="date"
                  className="mt-1 bg-white"
                  value={dateTo}
                  min={dateFrom}
                  onChange={(event) => setDateTo(event.target.value)}
                />
              </label>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-stone-500" aria-live="polite">
              Données du {formatDate(dateFrom)} au {formatDate(dateTo)}
            </p>
            <label className="flex items-center gap-3 text-xs font-medium text-stone-600">
              Chantier
              <select
                className="h-9 min-w-48 rounded-md border border-stone-200 bg-white px-2 text-sm font-normal text-stone-800"
                value={chantierId}
                onChange={(event) => setChantierId(event.target.value)}
              >
                <option value="all">Tous les chantiers</option>
                {report?.chantiers.map((chantier) => (
                  <option key={chantier.id} value={chantier.id}>
                    {chantier.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {isError && <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">Impossible de charger le reporting.</p>}
        {isLoading && <p className="rounded-lg border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">Chargement du reporting...</p>}
        {report && !isLoading && (
          <>
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <Kpi label="Prix de vente HT" value={formatMoney(report.prixVenteHT)} tone="positive" />
              <Kpi label="Coût réel" value={formatMoney(report.coutTotal)} tone="negative" />
              <Kpi label="Marge estimée" value={formatMoney(report.margeEstimee)} tone={report.margeEstimee >= 0 ? "positive" : "negative"} />
              <Kpi label="Taux de marge" value={report.tauxMarge == null ? "-" : `${report.tauxMarge.toFixed(1)} %`} tone={report.margeEstimee >= 0 ? "positive" : "negative"} />
              <Kpi label="Sorties période" value={formatMoney(report.totalSorties)} tone="negative" />
              <Kpi label="Solde net période" value={formatMoney(report.soldeNet)} tone={report.soldeNet >= 0 ? "positive" : "negative"} />
            </section>

            <section className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
              <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-stone-900">Entrées et sorties</h2><p className="text-xs text-stone-500">Évolution quotidienne de la période</p></div><WalletCards className="size-5 text-orange-600" /></div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%"><BarChart data={report.serie} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" /><XAxis dataKey="date" tickFormatter={(value: string) => value.slice(5)} tick={{ fontSize: 11 }} /><YAxis tickFormatter={(value: number) => `${value} €`} tick={{ fontSize: 11 }} /><Tooltip formatter={(value) => formatMoney(typeof value === "number" ? value : Number(value) || 0)} labelFormatter={(value) => formatDate(String(value))} /><Legend /><Bar dataKey="entrees" name="Entrées" fill="#059669" radius={[3, 3, 0, 0]} /><Bar dataKey="sorties" name="Sorties" fill="#ea580c" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
                </div>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <h2 className="font-semibold text-stone-900">
                      Répartition des entrées
                    </h2>
                    <span className="text-sm font-semibold tabular-nums text-emerald-700">
                      {formatMoney(report.totalEntrees)}
                    </span>
                  </div>
                  <p className="mb-2 text-xs text-stone-500">
                    Encaissements par type de facture
                  </p>
                  {report.repartitionEntrees ? (
                    <>
                      <CostLine
                        label="Factures de situation"
                        value={report.repartitionEntrees.situations}
                      />
                      <CostLine
                        label="Retours de garantie"
                        value={report.repartitionEntrees.retoursGarantie}
                      />
                    </>
                  ) : (
                    <p className="text-sm text-amber-700">
                      Détail indisponible. Actualisez le reporting après le
                      redémarrage de l&apos;API.
                    </p>
                  )}
                </div>
                <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
                  <h2 className="mb-3 font-semibold text-stone-900">
                    Répartition des sorties
                  </h2>
                  <CostLine
                    label="Main-d&apos;œuvre interne"
                    value={report.coutMainOeuvre}
                  />
                  <CostLine
                    label="Sous-traitance"
                    value={report.coutSousTraitance}
                  />
                  <CostLine
                    label="Matériaux"
                    value={report.coutMateriaux}
                  />
                  <CostLine label="Autres" value={report.coutAutres} />
                  <CostLine label="Total" value={report.coutTotal} />
                </div>
              </div>
            </section>

            <PayablesSection report={report} />
            <UnpaidInvoicesSection report={report} />

            <section><div className="mb-3"><h2 className="font-semibold text-stone-900">Chantiers concernés</h2><p className="text-xs text-stone-500">Chantiers commencés, terminés ou actifs pendant la période.</p></div><ReportTable chantiers={report.chantiers} /></section>
          </>
        )}
      </div>
    </div>
  );
}