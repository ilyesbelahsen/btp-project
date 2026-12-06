"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import {
  Check,
  ChevronDown,
  CircleDollarSign,
  FileText,
  Send,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTachesChantier } from "@/features/chantier/hooks/useTachesChantier";
import { useAuthStore } from "@/stores/auth.store";
import {
  useCreateFactureRetourGarantie,
  useCreateSituation,
  useFacturationAction,
  useRetourGarantie,
  useSituationAction,
  useSituations,
  useUpdateSituation,
} from "@/features/facturation/hooks/useSituations";
import type {
  RetourGarantieStatus,
  Situation,
} from "@/features/facturation/types";
import type { TacheChantier } from "@/features/chantier/types";

function euro(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function currentPeriod() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(period: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(new Date(`${period}-01`));
}

function situationLabel(status: Situation["statut"]) {
  return {
    BROUILLON: "Brouillon",
    SOUMISE: "À valider",
    VALIDEE: "Validée",
    A_CORRIGER: "À corriger",
    REFUSEE: "Refusée",
  }[status];
}

function factureLabel(status: NonNullable<Situation["facture"]>["statut"]) {
  return {
    BROUILLON: "Brouillon",
    ETABLIE: "Établie",
    ENVOYEE: "Envoyée",
    PARTIELLEMENT_ENCAISSEE: "Partiellement encaissée",
    ENCAISSEE: "Encaissée",
    EN_RETARD: "En retard",
    ANNULEE: "Annulée",
  }[status];
}

function statusTone(
  status: Situation["statut"] | NonNullable<Situation["facture"]>["statut"],
) {
  if (["VALIDEE", "ENCAISSEE"].includes(status))
    return "bg-emerald-50 text-emerald-700";
  if (
    ["SOUMISE", "ETABLIE", "ENVOYEE", "PARTIELLEMENT_ENCAISSEE"].includes(
      status,
    )
  )
    return "bg-blue-50 text-blue-700";
  if (["A_CORRIGER", "EN_RETARD"].includes(status))
    return "bg-amber-50 text-amber-700";
  if (["REFUSEE", "ANNULEE"].includes(status)) return "bg-red-50 text-red-700";
  return "bg-stone-100 text-stone-600";
}

function initialProgress(
  selected: Situation | undefined,
  previous: Situation | undefined,
  tasks: TacheChantier[],
) {
  const progress: Record<string, number> = {};
  for (const task of tasks) progress[task.id] = 0;
  for (const line of (selected ?? previous)?.lignes ?? [])
    progress[line.tacheId] = line.avancementCumule;
  return progress;
}

export function SituationsSection({ chantierId }: { chantierId: string }) {
  const [period, setPeriod] = useState(currentPeriod);
  const { data: situations = [], isLoading } = useSituations(chantierId);
  const { data: tasks = [] } = useTachesChantier(chantierId);
  const {
    data: retourGarantie,
    isLoading: isRetourGarantieLoading,
    isError: isRetourGarantieError,
  } = useRetourGarantie(chantierId);
  const selected = situations.find(
    (situation) => situation.periode.slice(0, 7) === period,
  );
  const previous = situations
    .filter((situation) => situation.periode.slice(0, 7) < period)
    .sort((first, second) => second.periode.localeCompare(first.periode))[0];
  const invoices = situations.flatMap((situation) =>
    situation.facture ? [{ situation, facture: situation.facture }] : [],
  );
  const invoiceCount = invoices.length;
  const collected =
    invoices.reduce(
      (total, entry) => total + entry.facture.montantEncaisse,
      0,
    ) + (retourGarantie?.facture?.montantEncaisse ?? 0);
  const totalInvoiceCount = invoiceCount + (retourGarantie?.facture ? 1 : 0);

  if (isLoading)
    return (
      <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="h-64 animate-pulse rounded-lg bg-stone-100" />
      </section>
    );

  return (
    <section className="space-y-6 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-col gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">
            Suivi de production
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Situations mensuelles
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-stone-500">
            Suivez simplement l’avancement de chaque tâche et l’état de la
            facture.
          </p>
        </div>
        <label className="shrink-0 text-xs font-semibold text-stone-600">
          Période
          <input
            type="month"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            className="mt-1 block h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm font-normal text-stone-800 shadow-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </label>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Situation sélectionnée"
          value={selected ? monthLabel(period) : "À préparer"}
          detail={
            selected
              ? situationLabel(selected.statut)
              : "Aucune situation créée"
          }
        />
        <SummaryCard
          label="Montant à facturer"
          value={selected ? euro(selected.montantFacturableHT) : "-"}
          detail="Sur la période sélectionnée"
        />
        <SummaryCard
          label="Total encaissé"
          value={euro(collected)}
          detail="Toutes les factures du chantier"
        />
        <SummaryCard
          label="Factures liées"
          value={String(totalInvoiceCount)}
          detail={
            totalInvoiceCount === 1
              ? "Facture enregistrée"
              : "Factures enregistrées"
          }
        />
      </div>
      <SituationStateSummary situation={selected} />

      <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-stone-900">
              Avancement de la période
            </h3>
            <p className="mt-1 text-sm text-stone-500">
              Saisissez le cumul atteint pour chaque tâche. La période
              précédente est reprise automatiquement. Plafond :{" "}
              {(retourGarantie?.avancementMax ?? 100).toLocaleString("fr-FR")}{" "}
              %.
            </p>
          </div>
          {selected && (
            <StatusBadge
              status={selected.statut}
              label={situationLabel(selected.statut)}
            />
          )}
        </div>
        <SituationEditor
          key={`${period}-${selected?.id ?? "nouvelle"}-${previous?.id ?? "sans-precedent"}-${selected?.statut ?? ""}-${tasks.length}-${retourGarantie?.avancementMax ?? 100}`}
          chantierId={chantierId}
          period={period}
          selected={selected}
          previous={previous}
          tasks={tasks}
          avancementMax={retourGarantie?.avancementMax ?? 100}
          isFinalized={Boolean(retourGarantie?.facture)}
        />
      </div>
      <ReturnGuaranteePanel
        chantierId={chantierId}
        status={retourGarantie}
        isLoading={isRetourGarantieLoading}
        isError={isRetourGarantieError}
      />
      <SituationHistory situations={situations} />
    </section>
  );
}

function ReturnGuaranteePanel({
  chantierId,
  status,
  isLoading,
  isError,
}: {
  chantierId: string;
  status: RetourGarantieStatus | undefined;
  isLoading: boolean;
  isError: boolean;
}) {
  const [dateEmission, setDateEmission] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [dateEncaissement, setDateEncaissement] = useState("");
  const { user } = useAuthStore();
  const canEstablish = ["ADMIN", "PATRON", "COMPTABLE"].includes(
    user?.role ?? "",
  );
  const createInvoice = useCreateFactureRetourGarantie(chantierId);
  const billingAction = useFacturationAction(chantierId);
  const facture = status?.facture;
  const remaining = facture
    ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
    : 0;
  const canRecordPayment = Boolean(
    facture &&
    facture.statut !== "ANNULEE" &&
    facture.statut !== "ENCAISSEE" &&
    remaining > 0,
  );
  const error =
    createInvoice.isError || billingAction.isError
      ? getApiErrorMessage(createInvoice.error ?? billingAction.error)
      : null;

  if (isLoading) return null;
  if (isError || !status) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Impossible de charger le suivi de la retenue de garantie.
      </p>
    );
  }
  if (!status.retenueGarantieActive) return null;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-semibold text-stone-900">
            Retour de retenue de garantie
          </h3>
          <p className="mt-1 text-sm text-stone-600">
            Retenue de {status.tauxRetenueGarantie.toLocaleString("fr-FR")} % du
            prix de vente HT · {euro(status.montantHT)} HT · plafond
            d’avancement {status.avancementMax.toLocaleString("fr-FR")} %.
          </p>
          <p className="mt-1 text-sm font-medium text-stone-700">
            Avancement actuel :{" "}
            {status.avancementGlobal.toLocaleString("fr-FR")} %
            {facture ? " · finalisé à 100 %" : ""}
          </p>
          {!facture && (
            <p className="mt-1 text-xs text-stone-500">
              {
                status.taches.filter(
                  (task) => task.avancementCumule >= status.avancementMax,
                ).length
              }{" "}
              / {status.taches.length} tâches au plafond requis.
            </p>
          )}
        </div>

        {facture ? (
          <div className="space-y-2 sm:text-right">
            <p className="text-sm font-semibold text-stone-800">
              Facture {facture.numero ?? "sans numéro"} ·{" "}
              {factureLabel(facture.statut)}
            </p>
            <p className="text-xs text-stone-500">
              Établie le{" "}
              {facture.dateEmission
                ? new Date(facture.dateEmission).toLocaleDateString("fr-FR")
                : "—"}
              {facture.dateDernierEncaissement
                ? ` · Encaissée le ${new Date(facture.dateDernierEncaissement).toLocaleDateString("fr-FR")}`
                : ""}
            </p>
            {canRecordPayment && canEstablish && (
              <div className="flex flex-wrap items-end gap-2 sm:justify-end">
                <label className="text-xs font-medium text-stone-600">
                  Date d’encaissement
                  <input
                    type="date"
                    value={dateEncaissement}
                    onChange={(event) =>
                      setDateEncaissement(event.target.value)
                    }
                    className="mt-1 block h-9 rounded-md border border-stone-300 bg-white px-2 text-sm font-normal text-stone-800"
                  />
                </label>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={billingAction.isPending || !dateEncaissement}
                  onClick={() =>
                    billingAction.mutate({
                      action: "payment",
                      factureId: facture.id,
                      montant: remaining,
                      date: new Date(
                        `${dateEncaissement}T12:00:00`,
                      ).toISOString(),
                    })
                  }
                >
                  <Wallet />
                  Enregistrer l’encaissement
                </Button>
              </div>
            )}
          </div>
        ) : (
          canEstablish &&
          status.eligible && (
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-xs font-medium text-stone-600">
                Date d’établissement
                <input
                  type="date"
                  value={dateEmission}
                  onChange={(event) => setDateEmission(event.target.value)}
                  className="mt-1 block h-9 rounded-md border border-stone-300 bg-white px-2 text-sm font-normal text-stone-800"
                />
              </label>
              <label className="text-xs font-medium text-stone-600">
                Date d’encaissement (facultative)
                <input
                  type="date"
                  value={dateEncaissement}
                  onChange={(event) => setDateEncaissement(event.target.value)}
                  className="mt-1 block h-9 rounded-md border border-stone-300 bg-white px-2 text-sm font-normal text-stone-800"
                />
              </label>
              <Button
                size="sm"
                disabled={createInvoice.isPending || !dateEmission}
                onClick={() =>
                  createInvoice.mutate({
                    dateEmission: new Date(
                      `${dateEmission}T12:00:00`,
                    ).toISOString(),
                    ...(dateEncaissement && {
                      dateEncaissement: new Date(
                        `${dateEncaissement}T12:00:00`,
                      ).toISOString(),
                    }),
                  })
                }
              >
                <FileText />
                Établir la facture de retour
              </Button>
            </div>
          )
        )}
      </div>
      {error && (
        <p className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {!facture && !status.eligible && (
        <p className="mt-3 text-xs text-stone-500">
          La facture sera disponible lorsque toutes les tâches auront atteint
          leur plafond.
        </p>
      )}
    </section>
  );
}

function getApiErrorMessage(error: unknown) {
  if (isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message;
    if (Array.isArray(message)) return message.join(" ");
    if (message) return message;
  }
  return error instanceof Error
    ? error.message
    : "Une erreur inattendue est survenue.";
}

function SummaryCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">
        {label}
      </p>
      <p className="mt-2 text-lg font-semibold text-stone-950">{value}</p>
      <p className="mt-1 text-xs text-stone-500">{detail}</p>
    </div>
  );
}

function SituationStateSummary({
  situation,
}: {
  situation: Situation | undefined;
}) {
  const facture = situation?.facture;
  const isValidated = situation?.statut === "VALIDEE";
  const isPaid = Boolean(
    facture &&
    (facture.statut === "ENCAISSEE" ||
      facture.montantEncaisse >= facture.montantNetAPayer),
  );
  const isUnpaid = Boolean(facture && !isPaid);
  const states = [
    {
      label: "Situation",
      value: isValidated ? "Validée" : "À valider",
      detail: situation ? situationLabel(situation.statut) : "Aucune situation",
      active: Boolean(situation && !isValidated),
      complete: isValidated,
    },
    {
      label: "Facturation",
      value:
        isValidated && !facture
          ? "Sans facture"
          : facture
            ? "Facture établie"
            : "En attente",
      detail: facture
        ? `Montant : ${euro(facture.montantNetAPayer)}`
        : "À établir après validation",
      active: Boolean(isValidated && !facture),
      complete: Boolean(facture),
    },
    {
      label: "Encaissement",
      value: isUnpaid ? "Non encaissé" : facture ? "Encaissé" : "-",
      detail:
        isUnpaid && facture
          ? `${euro(facture.montantEncaisse)} / ${euro(facture.montantNetAPayer)}`
          : facture
            ? euro(facture.montantEncaisse)
            : "Aucun règlement",
      active: isUnpaid,
      complete: isPaid,
    },
  ];

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
      <div className="mb-3">
        <h3 className="font-semibold text-stone-900">État de la situation</h3>
        <p className="mt-1 text-sm text-stone-500">
          Le statut de la période sélectionnée, de la validation à
          l’encaissement.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {states.map((state) => (
          <div
            key={state.label}
            className={`rounded-lg border p-3 ${state.active ? "border-orange-300 bg-orange-50" : state.complete ? "border-emerald-200 bg-emerald-50/60" : "border-stone-200 bg-stone-50"}`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
              {state.label}
            </p>
            <p
              className={`mt-1 text-sm font-semibold ${state.active ? "text-orange-800" : state.complete ? "text-emerald-800" : "text-stone-700"}`}
            >
              {state.value}
            </p>
            <p className="mt-1 text-xs text-stone-500">{state.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({
  status,
  label,
}: {
  status: Situation["statut"] | NonNullable<Situation["facture"]>["statut"];
  label: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(status)}`}
    >
      {label}
    </span>
  );
}

function SituationHistory({ situations }: { situations: Situation[] }) {
  const [openSituationIds, setOpenSituationIds] = useState<Set<string>>(
    () => new Set(situations[0] ? [situations[0].id] : []),
  );

  function toggleSituation(situationId: string) {
    setOpenSituationIds((currentIds) => {
      const nextIds = new Set(currentIds);
      if (nextIds.has(situationId)) nextIds.delete(situationId);
      else nextIds.add(situationId);
      return nextIds;
    });
  }

  return (
    <section className="border-t border-stone-200 pt-6">
      <div className="mb-3">
        <h3 className="font-semibold text-stone-900">
          Historique des situations
        </h3>
        <p className="mt-1 text-sm text-stone-500">
          Consultez le détail de l’avancement par période.
        </p>
      </div>
      <div className="space-y-3">
        {situations.length === 0 ? (
          <EmptyState label="Aucune situation enregistrée." />
        ) : (
          situations.map((situation) => (
            <SituationHistoryItem
              key={situation.id}
              situation={situation}
              isOpen={openSituationIds.has(situation.id)}
              onToggle={() => toggleSituation(situation.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}

function SituationHistoryItem({
  situation,
  isOpen,
  onToggle,
}: {
  situation: Situation;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const facture = situation.facture;
  return (
    <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50/70 px-4 py-3 text-left transition-colors hover:bg-orange-50/60"
      >
        <span className="flex min-w-0 items-center gap-2">
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
          <span className="font-semibold capitalize text-stone-800">
            {monthLabel(situation.periode.slice(0, 7))}
          </span>
        </span>
        <span className="flex flex-wrap items-center justify-end gap-2">
          <span className="text-sm font-medium text-stone-700">
            {euro(situation.montantFacturableHT)} HT
          </span>
          <StatusBadge
            status={situation.statut}
            label={situationLabel(situation.statut)}
          />
          {facture ? (
            <span className="text-xs font-medium text-stone-600">
              Facture {facture.numero ?? "sans numéro"} ·{" "}
              {factureLabel(facture.statut)} · {euro(facture.montantEncaisse)}{" "}
              encaissé
            </span>
          ) : (
            <span className="text-xs text-stone-400">Sans facture</span>
          )}
        </span>
      </button>
      {isOpen && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
              <tr className="border-b border-stone-100">
                <th className="px-4 py-2.5">Tâche</th>
                <th className="w-32 px-4 py-2.5 text-right">Cumul</th>
                <th className="w-32 px-4 py-2.5 text-right">Ce mois</th>
                <th className="w-36 px-4 py-2.5 text-right">Facturable HT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {situation.lignes.map((line) => (
                <tr key={line.id} className="text-stone-600">
                  <td className="max-w-0 px-4 py-2.5 font-medium text-stone-800">
                    {line.tache.libelle}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {line.avancementCumule.toFixed(2)} %
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-orange-700">
                    +{line.avancementMois.toFixed(2)} %
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {euro(line.montantFacturableHT)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <p className="rounded-lg border border-dashed border-stone-200 px-4 py-6 text-center text-sm text-stone-500">
      {label}
    </p>
  );
}

function SituationEditor({
  chantierId,
  period,
  selected,
  previous,
  tasks,
  avancementMax,
  isFinalized,
}: {
  chantierId: string;
  period: string;
  selected: Situation | undefined;
  previous: Situation | undefined;
  tasks: TacheChantier[];
  avancementMax: number;
  isFinalized: boolean;
}) {
  const [progress, setProgress] = useState(() =>
    initialProgress(selected, previous, tasks),
  );
  const [comment, setComment] = useState(selected?.commentaire ?? "");
  const createSituation = useCreateSituation(chantierId);
  const updateSituation = useUpdateSituation(chantierId);
  const situationAction = useSituationAction(chantierId);
  const billingAction = useFacturationAction(chantierId);
  const editable =
    !isFinalized &&
    (!selected ||
      selected.statut === "BROUILLON" ||
      selected.statut === "A_CORRIGER");
  const actionPending =
    createSituation.isPending ||
    updateSituation.isPending ||
    situationAction.isPending ||
    billingAction.isPending;

  function lines() {
    return tasks.map((task) => ({
      tacheId: task.id,
      avancementCumule: Math.min(
        avancementMax,
        Math.max(0, progress[task.id] ?? 0),
      ),
    }));
  }

  async function submitSituation() {
    const dto = { lignes: lines(), commentaire: comment };
    const situation = selected
      ? await updateSituation.mutateAsync({ situationId: selected.id, dto })
      : await createSituation.mutateAsync({ periode: period, ...dto });
    await situationAction.mutateAsync({
      action: "submit",
      situationId: situation.id,
    });
  }

  if (tasks.length === 0)
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Ajoutez les tâches du devis avant de créer une situation.
      </p>
    );

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-stone-50 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-4 py-3">Tâche</th>
              <th className="px-4 py-3 text-right">Vendu HT</th>
              <th className="px-4 py-3">Avancement cumulé</th>
              <th className="px-4 py-3 text-right">Facturable HT</th>
              <th className="px-4 py-3">Commentaire</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {tasks.map((task) => {
              const line = selected?.lignes.find(
                (item) => item.tacheId === task.id,
              );
              return (
                <tr key={task.id}>
                  <td className="px-4 py-3 font-medium text-stone-800">
                    {task.libelle}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-stone-600">
                    {euro(task.prixVenduHT ?? 0)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max={avancementMax}
                        step="0.01"
                        disabled={!editable}
                        value={isFinalized ? 100 : (progress[task.id] ?? 0)}
                        onChange={(event) =>
                          setProgress({
                            ...progress,
                            [task.id]: Math.min(
                              avancementMax,
                              Math.max(0, Number(event.target.value)),
                            ),
                          })
                        }
                        className="w-24"
                      />
                      <span className="text-xs text-stone-400">%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-stone-700">
                    {line ? euro(line.montantFacturableHT) : "-"}
                  </td>
                  <td className="max-w-64 px-4 py-3 text-stone-500">
                    {line?.commentaire ?? "-"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {editable && (
        <Input
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Commentaire de la situation"
          className="mt-3 bg-white"
        />
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-600">
          {selected ? (
            <span className="font-medium text-stone-800">
              {situationLabel(selected.statut)}
            </span>
          ) : (
            "Nouvelle situation à préparer"
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {editable && (
            <Button
              variant="outline"
              disabled={actionPending}
              onClick={submitSituation}
            >
              <Send />
              Soumettre
            </Button>
          )}
          {!isFinalized && selected?.statut === "SOUMISE" && (
            <Button
              disabled={actionPending}
              onClick={() =>
                situationAction.mutate({
                  action: "validate",
                  situationId: selected.id,
                })
              }
            >
              <Check />
              Valider
            </Button>
          )}
        </div>
      </div>
      {selected?.statut === "VALIDEE" && (
        <BillingPanel
          facture={selected.facture}
          montantFacturableHT={selected.montantFacturableHT}
          situationId={selected.id}
          billingAction={billingAction}
          pending={actionPending}
        />
      )}
    </div>
  );
}

function BillingPanel({
  facture,
  montantFacturableHT,
  situationId,
  billingAction,
  pending,
}: {
  facture: NonNullable<Situation["facture"]> | null | undefined;
  montantFacturableHT: number;
  situationId: string;
  billingAction: ReturnType<typeof useFacturationAction>;
  pending: boolean;
}) {
  const [paymentDate, setPaymentDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const remaining = facture
    ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
    : 0;
  const paymentLabel =
    facture && remaining === 0
      ? `Facture encaissée · ${euro(facture.montantEncaisse)} encaissé`
      : facture
        ? `Facture ${factureLabel(facture.statut).toLowerCase()} · ${euro(remaining)} reste à régler`
        : `Montant à facturer : ${euro(montantFacturableHT)} HT`;
  return (
    <div className="mt-5 rounded-lg border border-orange-200 bg-orange-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CircleDollarSign className="h-4 w-4 text-orange-700" />
            <p className="font-semibold text-stone-900">Facturation</p>
          </div>
          <p className="mt-1 text-sm text-stone-600">{paymentLabel}</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          {!facture ? (
            <Button
              size="sm"
              disabled={pending}
              onClick={() =>
                billingAction.mutate({ action: "create", situationId })
              }
            >
              <FileText />
              Établir la facture
            </Button>
          ) : facture.statut !== "ENCAISSEE" && facture.statut !== "ANNULEE" ? (
            <>
              <label className="text-xs font-medium text-stone-600">
                Date d’encaissement
                <input
                  type="date"
                  value={paymentDate}
                  onChange={(event) => setPaymentDate(event.target.value)}
                  className="mt-1 block h-9 rounded-md border border-stone-300 bg-white px-2 text-sm font-normal text-stone-800"
                />
              </label>
              <Button
                size="sm"
                variant="secondary"
                disabled={pending || !paymentDate}
                onClick={() =>
                  billingAction.mutate({
                    action: "payment",
                    factureId: facture.id,
                    montant: remaining,
                    date: new Date(`${paymentDate}T12:00:00`).toISOString(),
                  })
                }
              >
                <Wallet />
                Enregistrer le solde
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
