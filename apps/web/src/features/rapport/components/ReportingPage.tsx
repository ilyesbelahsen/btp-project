"use client";

import { useMemo, useState } from "react";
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
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  pdf,
} from "@react-pdf/renderer";
import { Download, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useReporting } from "@/features/rapport/reporting.hooks";
import type {
  FactureImpayeeReporting,
  ReportingChantier,
  ReportingGlobal,
  RetourGarantieAFacturer,
} from "@/features/rapport/reporting.types";
import { cn } from "@/lib/utils";

type ReportingPreset =
  | "mois"
  | "trimestre"
  | "semestre"
  | "annee"
  | "personnalisee";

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
  let start: Date;
  let end: Date;
  if (preset === "trimestre") {
    const currentQuarterStart = Math.floor(today.getMonth() / 3) * 3;
    start = new Date(today.getFullYear(), currentQuarterStart - 3, 1);
    end = new Date(today.getFullYear(), currentQuarterStart, 0);
  } else if (preset === "semestre") {
    const currentSemesterStart = today.getMonth() < 6 ? 0 : 6;
    start = new Date(today.getFullYear(), currentSemesterStart - 6, 1);
    end = new Date(today.getFullYear(), currentSemesterStart, 0);
  } else if (preset === "annee") {
    start = new Date(today.getFullYear(), 0, 1);
    end = new Date(today);
  } else {
    start = new Date(today.getFullYear(), today.getMonth(), 1);
    end = new Date(today);
  }
  return { dateFrom: dateValue(start), dateTo: dateValue(end) };
}

function statusLabel(status: string): string {
  return (
    {
      EN_COURS: "En cours",
      TERMINE: "Terminé",
      EN_PAUSE: "En pause",
      ANNULE: "Annulé",
    }[status] ?? status
  );
}

function alertLabel(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "Dans les objectifs",
    attention: "À surveiller",
    critique: "Critique",
  }[alert];
}

function alertClass(alert: ReportingChantier["alerte"]): string {
  return {
    ok: "bg-emerald-50 text-emerald-700",
    attention: "bg-amber-50 text-amber-700",
    critique: "bg-red-50 text-red-700",
  }[alert];
}

function factureStatusLabel(status: FactureImpayeeReporting["statut"]) {
  return {
    ETABLIE: "Établie",
    ENVOYEE: "Envoyée",
    PARTIELLEMENT_ENCAISSEE: "Partiellement encaissée",
    EN_RETARD: "En retard",
  }[status];
}

function ReportPdfDocument({ report }: { report: ReportingGlobal }) {
  const entreesParChantier = report.entreesParChantier ?? [];
  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.title}>Rapport d&apos;activité BTP</Text>
        <Text style={pdfStyles.subtitle}>
          Du {formatDate(report.dateFrom)} au {formatDate(report.dateTo)}
        </Text>
        <View style={pdfStyles.kpis}>
          <Text style={pdfStyles.kpi}>
            Entrées: {formatMoney(report.totalEntrees)}
          </Text>
          <Text style={pdfStyles.kpi}>
            Sorties: {formatMoney(report.totalSorties)}
          </Text>
        </View>
        <Text style={pdfStyles.section}>Répartition des entrées</Text>
        {entreesParChantier.map((entry) => (
          <Text key={entry.chantierId} style={pdfStyles.line}>
            {entry.chantierName}: {formatMoney(entry.montant)}
          </Text>
        ))}
        <Text style={pdfStyles.section}>
          Factures établies non encaissées
        </Text>
        {report.facturesImpayees.length ? (
          report.facturesImpayees.map((facture) => (
            <Text key={facture.id} style={pdfStyles.line}>
              {facture.chantierName} - {facture.numero ?? "Sans numéro"} :{" "}
              {formatMoney(facture.montantRestant)} restant dû
            </Text>
          ))
        ) : (
          <Text style={pdfStyles.line}>Aucune facture impayée.</Text>
        )}
        <Text style={pdfStyles.section}>Retours de garantie à facturer</Text>
        {report.retoursGarantieAFacturer.length ? (
          report.retoursGarantieAFacturer.map((retour) => (
            <Text key={retour.id} style={pdfStyles.line}>
              {retour.name} - retenue {retour.tauxRetenueGarantie} %, plafond{" "}
              {retour.avancementMax} % : {formatMoney(retour.montantHT)} HT
            </Text>
          ))
        ) : (
          <Text style={pdfStyles.line}>
            Aucun chantier éligible à la facturation du retour de garantie.
          </Text>
        )}
        <Text style={pdfStyles.section}>Répartition des sorties</Text>
        <Text style={pdfStyles.line}>
          Main-d&apos;œuvre interne: {formatMoney(report.coutMainOeuvre)}
        </Text>
        <Text style={pdfStyles.line}>
          Sous-traitance: {formatMoney(report.coutSousTraitance)}
        </Text>
        <Text style={pdfStyles.line}>
          Matériaux: {formatMoney(report.coutMateriaux)}
        </Text>
        <Text style={pdfStyles.line}>
          Autres dépenses: {formatMoney(report.coutAutres)}
        </Text>
        <Text style={pdfStyles.section}>Rentabilité</Text>
        <Text style={pdfStyles.line}>
          Prix de vente HT: {formatMoney(report.prixVenteHT)}
        </Text>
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
              Période: {formatDate(chantier.startDate)} au{" "}
              {chantier.endDate ? formatDate(chantier.endDate) : "en cours"}
            </Text>
            <Text style={pdfStyles.line}>
              Main-d&apos;œuvre {formatMoney(chantier.coutMainOeuvre)} |
              Sous-traitance {formatMoney(chantier.coutSousTraitance)} |
              Matériaux {formatMoney(chantier.coutMateriaux)} | Total{" "}
              {formatMoney(chantier.coutTotal)}
            </Text>
            <Text style={pdfStyles.line}>
              Vente HT {formatMoney(chantier.prixVenteHT)} | Marge{" "}
              {formatMoney(chantier.margeEstimee)} | Budget consommé{" "}
              {chantier.budgetConsomme === null
                ? "-"
                : `${chantier.budgetConsomme.toFixed(1)} %`}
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
  chantier: {
    borderBottom: "1 solid #d6d3d1",
    paddingBottom: 8,
    marginBottom: 8,
  },
  chantierTitle: { fontWeight: 700, marginBottom: 4 },
});

function Kpi({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 text-xl font-semibold tabular-nums",
          tone === "positive" && "text-emerald-700",
          tone === "negative" && "text-red-700",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function CostLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between border-b border-stone-100 py-2 text-sm last:border-0">
      <span className="text-stone-600">{label}</span>
      <span className="font-semibold tabular-nums text-stone-900">
        {formatMoney(value)}
      </span>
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
              <td className="px-4 py-3 font-medium text-stone-900">
                {chantier.name}
              </td>
              <td className="px-4 py-3 text-stone-600">
                {statusLabel(chantier.status)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.prixVenteHT)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {chantier.budgetConsomme === null
                  ? "-"
                  : `${chantier.budgetConsomme.toFixed(1)} %`}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.coutMainOeuvre)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.coutSousTraitance)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatMoney(chantier.coutMateriaux)}
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums">
                {formatMoney(chantier.coutTotal)}
              </td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    "inline-flex rounded-full px-2 py-1 text-xs font-semibold",
                    alertClass(chantier.alerte),
                  )}
                >
                  {alertLabel(chantier.alerte)}
                </span>
              </td>
            </tr>
          ))}
          {!chantiers.length && (
            <tr>
              <td colSpan={9} className="px-4 py-8 text-center text-stone-500">
                Aucun chantier sur cette période.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function OutstandingInvoices({
  invoices,
}: {
  invoices: FactureImpayeeReporting[];
}) {
  const totalRestant = invoices.reduce(
    (total, facture) => total + facture.montantRestant,
    0,
  );

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-semibold text-stone-900">
            Factures établies non encaissées
          </h2>
          <p className="text-xs text-stone-500">
            Toutes périodes et dates d’échéance confondues.
          </p>
        </div>
        <p className="text-sm font-semibold tabular-nums text-stone-900">
          Restant dû : {formatMoney(totalRestant)}
        </p>
      </div>
      {invoices.length ? (
        <div className="divide-y divide-stone-100">
          {invoices.map((facture) => (
            <article
              key={facture.id}
              className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-stone-900">
                  {facture.chantierName} ·{" "}
                  {facture.type === "RETOUR_GARANTIE"
                    ? "Retour de garantie"
                    : "Situation"}{" "}
                  · {facture.numero ?? "Sans numéro"}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {factureStatusLabel(facture.statut)}
                  {facture.dateEmission
                    ? ` · Émise le ${formatDate(facture.dateEmission)}`
                    : ""}
                  {facture.dateEcheance
                    ? ` · Échéance le ${formatDate(facture.dateEcheance)}`
                    : ""}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold tabular-nums text-orange-800">
                {formatMoney(facture.montantRestant)}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="py-3 text-sm text-stone-500">
          Aucune facture avec un solde restant dû.
        </p>
      )}
    </section>
  );
}

function RetoursGarantieAFacturer({
  retours,
}: {
  retours: RetourGarantieAFacturer[];
}) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="mb-4">
        <h2 className="font-semibold text-stone-900">
          Retours de garantie à facturer
        </h2>
        <p className="text-xs text-stone-500">
          Tous les chantiers dont les tâches ont atteint leur plafond, sans
          filtre de période.
        </p>
      </div>
      {retours.length ? (
        <div className="divide-y divide-stone-100">
          {retours.map((retour) => (
            <article
              key={retour.id}
              className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-stone-900">{retour.name}</p>
                <p className="mt-1 text-xs text-stone-500">
                  Plafond atteint : {retour.avancementMax} % · Retenue :{" "}
                  {retour.tauxRetenueGarantie} %
                </p>
                <p className="mt-1 text-sm font-semibold text-orange-800">
                  À facturer : {formatMoney(retour.montantHT)} HT
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href={`/dashboard/chantiers/${retour.id}/situations`}>
                  Voir plus
                </Link>
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <p className="py-3 text-sm text-stone-500">
          Aucun chantier n’est actuellement éligible à la facture de retour de
          garantie.
        </p>
      )}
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
  const periode = useMemo(
    () => ({
      dateFrom,
      dateTo,
      ...(chantierId !== "all" ? { chantierId } : {}),
    }),
    [chantierId, dateFrom, dateTo],
  );
  const { data: report, isLoading, isError } = useReporting(periode);
  const entreesParChantier = report?.entreesParChantier ?? [];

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
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
              Pilotage financier
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
              Reporting entreprise
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
              Encaissements, dépenses et activité des chantiers sur la période
              sélectionnée.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => void exportPdf()}
            disabled={!report || exporting}
          >
            <Download /> {exporting ? "Génération..." : "Exporter le PDF"}
          </Button>
        </div>

        <section
          className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm"
          aria-label="Filtres du reporting"
        >
          <div className="grid gap-4 md:grid-cols-4 md:items-end">
            <label className="text-xs font-medium text-stone-600">
              Période
              <select
                className="mt-1 block h-9 w-full rounded-md border border-stone-200 bg-white px-2 text-sm font-normal text-stone-800"
                value={preset}
                onChange={(event) =>
                  changePreset(event.target.value as ReportingPreset)
                }
              >
                <option value="mois">Mois</option>
                <option value="trimestre">Dernier trimestre</option>
                <option value="semestre">Dernier semestre</option>
                <option value="annee">Année</option>
                <option value="personnalisee">Personnalisé</option>
              </select>
            </label>
            <label className="text-xs font-medium text-stone-600">
              Du
              <Input
                type="date"
                className="mt-1"
                value={dateFrom}
                onChange={(event) => {
                  setPreset("personnalisee");
                  setDateFrom(event.target.value);
                }}
              />
            </label>
            <label className="text-xs font-medium text-stone-600">
              Au
              <Input
                type="date"
                className="mt-1"
                value={dateTo}
                onChange={(event) => {
                  setPreset("personnalisee");
                  setDateTo(event.target.value);
                }}
              />
            </label>
            <label className="text-xs font-medium text-stone-600">
              Chantier
              <select
                className="mt-1 block h-9 w-full rounded-md border border-stone-200 bg-white px-2 text-sm font-normal text-stone-800"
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

        {isError && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Impossible de charger le reporting.
          </p>
        )}
        {isLoading && (
          <p className="rounded-lg border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Chargement du reporting...
          </p>
        )}
        {report && !isLoading && (
          <>
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <Kpi
                label="Prix de vente HT"
                value={formatMoney(report.prixVenteHT)}
                tone="positive"
              />
              <Kpi
                label="Coût réel"
                value={formatMoney(report.coutTotal)}
                tone="negative"
              />
              <Kpi
                label="Marge estimée"
                value={formatMoney(report.margeEstimee)}
                tone={report.margeEstimee >= 0 ? "positive" : "negative"}
              />
              <Kpi
                label="Taux de marge"
                value={
                  report.tauxMarge == null
                    ? "-"
                    : `${report.tauxMarge.toFixed(1)} %`
                }
                tone={report.margeEstimee >= 0 ? "positive" : "negative"}
              />
              <Kpi
                label="Entrées période"
                value={formatMoney(report.totalEntrees)}
                tone="positive"
              />
              <Kpi
                label="Sorties période"
                value={formatMoney(report.totalSorties)}
                tone="negative"
              />
            </section>

            <section className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
              <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-stone-900">
                      Entrées et sorties
                    </h2>
                    <p className="text-xs text-stone-500">
                      Évolution quotidienne de la période
                    </p>
                  </div>
                  <WalletCards className="size-5 text-orange-600" />
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={report.serie}
                      margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value: string) => value.slice(5)}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis
                        tickFormatter={(value: number) => `${value} €`}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        formatter={(value) =>
                          formatMoney(
                            typeof value === "number"
                              ? value
                              : Number(value) || 0,
                          )
                        }
                        labelFormatter={(value) => formatDate(String(value))}
                      />
                      <Legend />
                      <Bar
                        dataKey="entrees"
                        name="Entrées"
                        fill="#059669"
                        radius={[3, 3, 0, 0]}
                      />
                      <Bar
                        dataKey="sorties"
                        name="Sorties"
                        fill="#ea580c"
                        radius={[3, 3, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="space-y-6">
                <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
                  <h2 className="mb-3 font-semibold text-stone-900">
                    Répartition des entrées
                  </h2>
                  {entreesParChantier.length ? (
                    entreesParChantier.map((entry) => (
                      <CostLine
                        key={entry.chantierId}
                        label={entry.chantierName}
                        value={entry.montant}
                      />
                    ))
                  ) : (
                    <p className="text-sm text-stone-500">
                      Aucun encaissement sur la période.
                    </p>
                  )}
                  <CostLine
                    label="Total encaissé"
                    value={entreesParChantier.reduce(
                      (total, entry) => total + entry.montant,
                      0,
                    )}
                  />
                </div>
                <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
                  <h2 className="mb-3 font-semibold text-stone-900">
                    Répartition des sorties
                  </h2>
                  <CostLine
                    label="Main-d'œuvre interne"
                    value={report.coutMainOeuvre}
                  />
                  <CostLine
                    label="Sous-traitance"
                    value={report.coutSousTraitance}
                  />
                  <CostLine label="Matériaux" value={report.coutMateriaux} />
                  <CostLine label="Autres" value={report.coutAutres} />
                  <CostLine label="Total" value={report.coutTotal} />
                </div>
              </div>
            </section>

            <section>
              <div className="mb-3">
                <h2 className="font-semibold text-stone-900">
                  Chantiers concernés
                </h2>
                <p className="text-xs text-stone-500">
                  Chantiers commencés, terminés ou actifs pendant la période.
                </p>
              </div>
              <ReportTable chantiers={report.chantiers} />
            </section>

            <OutstandingInvoices invoices={report.facturesImpayees} />
            <RetoursGarantieAFacturer
              retours={report.retoursGarantieAFacturer}
            />
          </>
        )}
      </div>
    </div>
  );
}
