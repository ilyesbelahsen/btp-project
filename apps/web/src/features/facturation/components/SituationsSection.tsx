"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CircleDollarSign,
  FileText,
  Send,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChantier } from "@/features/chantier/hooks/useChantiers";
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

function shiftPeriod(period: string, offset: number) {
  const [year, month] = period.split("-").map(Number);
  const shiftedDate = new Date(year, month - 1 + offset, 1);
  return `${shiftedDate.getFullYear()}-${String(
    shiftedDate.getMonth() + 1,
  ).padStart(2, "0")}`;
}

function monthLabel(period: string) {
  const [year, month] = period.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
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
    BROUILLON: "Non envoyée au client",
    ETABLIE: "Non envoyée au client",
    ENVOYEE: "En attente d’encaissement",
    PARTIELLEMENT_ENCAISSEE:
      "En attente d’encaissement · règlement partiel",
    ENCAISSEE: "Encaissée",
    EN_RETARD: "En attente d’encaissement · en retard",
    ANNULEE: "Annulée",
  }[status];
}

function statusTone(
  status: Situation["statut"] | NonNullable<Situation["facture"]>["statut"],
) {
  if (["VALIDEE", "ENCAISSEE"].includes(status))
    return "bg-emerald-50 text-emerald-800";
  if (
    ["SOUMISE", "ENVOYEE", "PARTIELLEMENT_ENCAISSEE"].includes(status)
  )
    return "bg-[#F5EDE7] text-[#41443D]";
  if (["A_CORRIGER", "EN_RETARD"].includes(status))
    return "bg-amber-50 text-amber-800";
  if (["REFUSEE", "ANNULEE"].includes(status)) return "bg-red-50 text-red-800";
  return "bg-[#EAE9E3] text-[#41443D]";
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

function initialLineComments(selected: Situation | undefined) {
  return Object.fromEntries(
    (selected?.lignes ?? []).map((line) => [line.tacheId, line.commentaire ?? ""]),
  );
}

export function SituationsSection({ chantierId }: { chantierId: string }) {
  const [period, setPeriod] = useState<string | null>(null);
  const {
    data: chantier,
    isLoading: isChantierLoading,
    isError: isChantierError,
  } = useChantier(chantierId);
  const { data: situations = [], isLoading } = useSituations(chantierId);
  const { data: tasks = [] } = useTachesChantier(chantierId);
  const {
    data: retourGarantie,
    isLoading: isRetourGarantieLoading,
    isError: isRetourGarantieError,
  } = useRetourGarantie(chantierId);
  const startPeriod = chantier?.startDate.slice(0, 7);
  const selectedPeriod =
    startPeriod && period && period >= startPeriod
      ? period
      : (startPeriod ?? currentPeriod());
  const visibleSituations = startPeriod
    ? situations.filter(
        (situation) => situation.periode.slice(0, 7) >= startPeriod,
      )
    : [];
  const selected = visibleSituations.find(
    (situation) => situation.periode.slice(0, 7) === selectedPeriod,
  );
  const previous = visibleSituations
    .filter((situation) => situation.periode.slice(0, 7) < selectedPeriod)
    .sort((first, second) => second.periode.localeCompare(first.periode))[0];
  const invoices = visibleSituations.flatMap((situation) =>
    situation.facture ? [{ situation, facture: situation.facture }] : [],
  );
  const invoiceCount = invoices.length;
  const collected =
    invoices.reduce(
      (total, entry) => total + entry.facture.montantEncaisse,
      0,
    ) + (retourGarantie?.facture?.montantEncaisse ?? 0);
  const totalInvoiceCount = invoiceCount + (retourGarantie?.facture ? 1 : 0);

  if (isLoading || isChantierLoading)
    return (
      <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-6">
        <div className="h-64 animate-pulse rounded-lg bg-[#EAE9E3]" />
      </section>
    );
  if (isChantierError || !chantier || !startPeriod)
    return (
      <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
        Impossible de charger la date de début du chantier.
      </p>
    );
  const canGoToPreviousMonth = selectedPeriod > startPeriod;

  return (
    <section className="space-y-6 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-5 sm:p-6">
      <header className="flex flex-col gap-4 border-b border-[#DEDED6] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]">
            <span aria-hidden="true" className="h-px w-[22px] bg-[#D86E3B]" />
            Suivi de production
          </p>
          <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-medium leading-[1.12] tracking-[-0.05em] text-[#252823]">
            Situations mensuelles
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#74766E]">
            Suivez simplement l’avancement de chaque tâche et l’état de la
            facture.
          </p>
        </div>
        <div className="shrink-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#74766E]">Période</p>
          <div className="mt-1 flex h-10 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
              aria-label="Mois précédent"
              disabled={!canGoToPreviousMonth}
              onClick={() =>
                setPeriod(shiftPeriod(selectedPeriod, -1))
              }
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <p
              className="min-w-36 text-center text-sm font-semibold capitalize text-[#252823]"
              aria-live="polite"
            >
              {monthLabel(selectedPeriod)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
              aria-label="Mois suivant"
              onClick={() =>
                setPeriod(shiftPeriod(selectedPeriod, 1))
              }
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Situation sélectionnée"
          value={selected ? monthLabel(selectedPeriod) : "À préparer"}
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

      <div className="rounded-lg border border-[#DEDED6] bg-[#ECEBE5] p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
              Avancement de la période
            </h3>
            <p className="mt-1 text-sm leading-6 text-[#74766E]">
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
          key={`${selectedPeriod}-${selected?.id ?? "nouvelle"}-${previous?.id ?? "sans-precedent"}-${selected?.statut ?? ""}-${tasks.length}-${retourGarantie?.avancementMax ?? 100}`}
          chantierId={chantierId}
          period={selectedPeriod}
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
      <SituationHistory situations={visibleSituations} />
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
  const today = new Date().toISOString().slice(0, 10);
  const [dateEnvoi, setDateEnvoi] = useState(today);
  const [dateEncaissement, setDateEncaissement] = useState(today);
  const { user } = useAuthStore();
  const canManageBilling = ["ADMIN", "PATRON", "COMPTABLE"].includes(
    user?.role ?? "",
  );
  const createInvoice = useCreateFactureRetourGarantie(chantierId);
  const billingAction = useFacturationAction(chantierId);
  const facture = status?.facture;
  const remaining = facture
    ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
    : 0;
  const isInvoiceSent = Boolean(
    facture &&
      [
        "ENVOYEE",
        "PARTIELLEMENT_ENCAISSEE",
        "ENCAISSEE",
        "EN_RETARD",
      ].includes(facture.statut),
  );
  const canRecordPayment = Boolean(
    facture &&
    isInvoiceSent &&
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
      <p className="rounded-lg border border-red-200 bg-[#FFFEFA] p-4 text-sm text-red-700">
        Impossible de charger le suivi de la retenue de garantie.
      </p>
    );
  }
  if (!status.retenueGarantieActive) return null;

  return (
    <section className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <div className="flex items-start gap-3 border-b border-[#DEDED6] pb-3">
        <span
          aria-hidden="true"
          className="mt-0.5 h-8 w-1 shrink-0 rounded-sm bg-amber-500"
        />
        <div className="min-w-0">
          <h3 className="text-base font-medium leading-5 tracking-[-0.02em] text-[#252823]">
            Retour de retenue de garantie
          </h3>
          <p className="mt-1 text-sm leading-5 text-[#41443D]">
            Retenue de {status.tauxRetenueGarantie.toLocaleString("fr-FR")} % du
            prix de vente HT
            <span className="mx-1.5 text-[#74766E]" aria-hidden="true">
              ·
            </span>
            {euro(status.montantHT)} HT
          </p>
        </div>
      </div>

      <div
        className={`mt-4 grid min-w-0 gap-3 md:items-start ${
          facture ? "md:grid-cols-[minmax(0,1fr)_minmax(280px,0.9fr)]" : ""
        }`}
      >
        {facture && (
          <div className="min-w-0">
            <InvoiceStatusDetails facture={facture} />
          </div>
        )}

        {facture &&
          canManageBilling &&
          ["BROUILLON", "ETABLIE"].includes(facture.statut) && (
            <div className="min-w-0 rounded-md border border-[#DEDED6] bg-[#F6F5F1] p-3 sm:p-4">
              <p className="mb-3 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
                Envoyer au client
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label
                  htmlFor="retour-garantie-date-envoi"
                  className="min-w-0 flex-1 text-xs font-medium text-[#41443D]"
                >
                  Date d’envoi au client *
                  <input
                    id="retour-garantie-date-envoi"
                    type="date"
                    value={dateEnvoi}
                    onChange={(event) => setDateEnvoi(event.target.value)}
                    className="mt-1.5 block h-10 w-full rounded-[4px] border border-[#DEDED6] bg-[#FFFEFA] px-2.5 text-sm font-normal text-[#252823] outline-none transition focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#D86E3B]"
                    required
                  />
                </label>
                <Button
                  size="sm"
                  variant="outline"
                  className="min-h-10 w-full shrink-0 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3] sm:w-auto"
                  disabled={billingAction.isPending || !dateEnvoi}
                  onClick={() =>
                    billingAction.mutate({
                      action: "send",
                      factureId: facture.id,
                      dateEnvoi: new Date(
                        `${dateEnvoi}T12:00:00`,
                      ).toISOString(),
                    })
                  }
                >
                  <Send />
                  Marquer envoyée au client
                </Button>
              </div>
            </div>
          )}

        {facture && canRecordPayment && canManageBilling && (
          <div className="min-w-0 rounded-md border border-[#DEDED6] bg-[#F6F5F1] p-3 sm:p-4">
            <p className="mb-3 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
              Enregistrer le règlement
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label
                htmlFor="retour-garantie-date-encaissement"
                className="min-w-0 flex-1 text-xs font-medium text-[#41443D]"
              >
                Date d’encaissement *
                <input
                  id="retour-garantie-date-encaissement"
                  type="date"
                  value={dateEncaissement}
                  onChange={(event) => setDateEncaissement(event.target.value)}
                  className="mt-1.5 block h-10 w-full rounded-[4px] border border-[#DEDED6] bg-[#FFFEFA] px-2.5 text-sm font-normal text-[#252823] outline-none transition focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#D86E3B]"
                />
              </label>
              <Button
                size="sm"
                variant="secondary"
                className="min-h-10 w-full shrink-0 rounded-[4px] border-[#DEDED6] bg-[#EAE9E3] text-[#252823] hover:bg-[#DEDED6] sm:w-auto"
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
          </div>
        )}

        {!facture && canManageBilling && status.eligible && (
          <div className="min-w-0 rounded-md border border-amber-200 bg-amber-50 p-3 sm:p-4">
            <p className="mb-3 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-amber-900">
              Prêt à envoyer
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label
                htmlFor="retour-garantie-date-envoi"
                className="min-w-0 flex-1 text-xs font-medium text-[#41443D]"
              >
                Date d’envoi au client *
                <input
                  id="retour-garantie-date-envoi"
                  type="date"
                  value={dateEnvoi}
                  onChange={(event) => setDateEnvoi(event.target.value)}
                  className="mt-1.5 block h-10 w-full rounded-[4px] border border-[#DEDED6] bg-[#FFFEFA] px-2.5 text-sm font-normal text-[#252823] outline-none transition focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#D86E3B]"
                  required
                />
              </label>
              <Button
                size="sm"
                className="min-h-10 w-full shrink-0 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823] sm:w-auto"
                disabled={createInvoice.isPending || !dateEnvoi}
                onClick={() =>
                  createInvoice.mutate({
                    dateEnvoi: new Date(
                      `${dateEnvoi}T12:00:00`,
                    ).toISOString(),
                  })
                }
              >
                <Send />
                Envoyer le retour de garantie
              </Button>
            </div>
          </div>
        )}
      </div>
      {error && (
        <p className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {!facture && !status.eligible && (
        <p className="mt-3 text-xs text-[#74766E]">
          Le retour de garantie pourra être envoyé lorsque toutes les tâches
          auront atteint leur plafond.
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
    <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
      <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
        {label}
      </p>
      <p className="mt-2 text-lg font-semibold tracking-[-0.03em] text-[#252823]">{value}</p>
      <p className="mt-1 text-xs text-[#74766E]">{detail}</p>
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
      (facture.montantNetAPayer > 0 &&
        facture.montantEncaisse >= facture.montantNetAPayer)),
  );
  const isInvoiceSent = Boolean(
    facture &&
      [
        "ENVOYEE",
        "PARTIELLEMENT_ENCAISSEE",
        "ENCAISSEE",
        "EN_RETARD",
      ].includes(facture.statut),
  );
  const isInvoiceCancelled = facture?.statut === "ANNULEE";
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
            ? factureLabel(facture.statut)
            : "En attente",
      detail: facture
        ? `Montant : ${euro(facture.montantNetAPayer)}`
        : "À établir après validation",
      active: Boolean(
        isValidated && (!facture || (!isInvoiceSent && !isInvoiceCancelled)),
      ),
      complete: isInvoiceSent,
    },
    {
      label: "Encaissement",
      value: !facture
        ? "-"
        : isInvoiceCancelled
          ? "Sans encaissement"
          : !isInvoiceSent
            ? "En attente d’envoi"
            : isPaid
              ? "Encaissé"
              : facture.montantEncaisse > 0
                ? "Règlement partiel"
                : "En attente d’encaissement",
      detail:
        !facture || isInvoiceCancelled
          ? isInvoiceCancelled
            ? "Facture annulée"
            : "Aucun règlement"
          : !isInvoiceSent
            ? "Après l’envoi au client"
            : `${euro(facture.montantEncaisse)} / ${euro(facture.montantNetAPayer)}`,
      active: Boolean(isInvoiceSent && !isPaid),
      complete: isPaid,
    },
  ];

  return (
    <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <div className="mb-3">
        <h3 className="text-base font-medium tracking-[-0.025em] text-[#252823]">État de la situation</h3>
        <p className="mt-1 text-sm text-[#74766E]">
          Le statut de la période sélectionnée, de la validation à
          l’encaissement.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        {states.map((state) => (
          <div
            key={state.label}
            className={`rounded-md border p-3 ${state.active ? "border-[#D86E3B] bg-[#F5EDE7]" : state.complete ? "border-emerald-200 bg-emerald-50" : "border-[#DEDED6] bg-[#F6F5F1]"}`}
          >
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
              {state.label}
            </p>
            <p
              className={`mt-1 text-sm font-semibold ${state.active ? "text-[#41443D]" : state.complete ? "text-emerald-800" : "text-[#41443D]"}`}
            >
              {state.value}
            </p>
            <p className="mt-1 text-xs text-[#74766E]">{state.detail}</p>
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
      className={`inline-flex shrink-0 rounded-[4px] px-2.5 py-1 text-xs font-semibold ${statusTone(status)}`}
    >
      {label}
    </span>
  );
}

function InvoiceStatusDetails({
  facture,
}: {
  facture: NonNullable<Situation["facture"]>;
}) {
  const isPaid =
    facture.statut === "ENCAISSEE" ||
    (facture.montantNetAPayer > 0 &&
      facture.montantEncaisse >= facture.montantNetAPayer);
  const remaining = Math.max(
    0,
    facture.montantNetAPayer - facture.montantEncaisse,
  );
  const dateDetail =
    facture.statut === "ENCAISSEE"
      ? `Encaissée le ${facture.dateDernierEncaissement ? new Date(facture.dateDernierEncaissement).toLocaleDateString("fr-FR") : "date non renseignée"}`
      : ["ENVOYEE", "PARTIELLEMENT_ENCAISSEE", "EN_RETARD"].includes(
            facture.statut,
          )
        ? `Envoyée au client le ${facture.dateEnvoi ? new Date(facture.dateEnvoi).toLocaleDateString("fr-FR") : "date non renseignée"}`
        : null;

  return (
    <div className="space-y-0.5 rounded-sm bg-[#F6F5F1] px-2 py-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[#41443D]">
          Facture {facture.numero ?? "—"}
        </span>
        <StatusBadge
          status={facture.statut}
          label={factureLabel(facture.statut)}
        />
      </div>
      <p className="text-xs text-[#41443D]">
        {isPaid
          ? `Montant encaissé : ${euro(facture.montantEncaisse)}`
          : facture.montantEncaisse > 0
            ? `Reste à encaisser : ${euro(remaining)} · Déjà encaissé : ${euro(facture.montantEncaisse)}`
            : `Montant à payer : ${euro(facture.montantNetAPayer)}`}
      </p>
      {dateDetail && <p className="text-xs text-[#74766E]">{dateDetail}</p>}
    </div>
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
    <section className="border-t border-[#DEDED6] pt-4">
      <div className="mb-2">
        <h3 className="text-base font-medium tracking-[-0.025em] text-[#252823]">
          Historique des situations
        </h3>
        <p className="mt-1 text-sm text-[#74766E]">
          Consultez le détail de l’avancement par période.
        </p>
      </div>
      <div className="space-y-2">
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
    <div className="overflow-hidden rounded-md border border-[#DEDED6] bg-[#FFFEFA]">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full flex-wrap items-center justify-between gap-2 border-b border-[#DEDED6] bg-[#ECEBE5] px-3 py-2 text-left text-[#252823] transition-colors hover:bg-[#EAE9E3] focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#D86E3B]"
      >
        <span className="flex min-w-0 items-center gap-2">
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-[#74766E] transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
          <span className="font-semibold capitalize text-[#252823]">
            {monthLabel(situation.periode.slice(0, 7))}
          </span>
        </span>
        <span className="flex flex-wrap items-center justify-end gap-2">
          <span className="text-sm font-medium text-[#41443D]">
            {euro(situation.montantFacturableHT)} HT
          </span>
          <StatusBadge
            status={situation.statut}
            label={situationLabel(situation.statut)}
          />
          {facture ? (
            <InvoiceStatusDetails facture={facture} />
          ) : (
            <span className="text-xs text-[#74766E]">Sans facture</span>
          )}
        </span>
      </button>
      {isOpen && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="bg-[#ECEBE5] font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[#74766E]">
              <tr className="border-b border-[#DEDED6]">
                <th className="px-3 py-2">Tâche</th>
                <th className="w-32 px-3 py-2 text-right">Cumul</th>
                <th className="w-32 px-3 py-2 text-right">Ce mois</th>
                <th className="w-36 px-3 py-2 text-right">Facturable HT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DEDED6]">
              {situation.lignes.map((line) => (
                <tr key={line.id} className="text-[#41443D]">
                  <td className="max-w-0 px-3 py-2 font-medium text-[#252823]">
                    {line.tache.libelle}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {line.avancementCumule.toFixed(2)} %
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-[#D86E3B]">
                    +{line.avancementMois.toFixed(2)} %
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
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
    <p className="rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-6 text-center text-sm text-[#74766E]">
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
  const [lineComments, setLineComments] = useState(() =>
    initialLineComments(selected),
  );
  const [comment, setComment] = useState(selected?.commentaire ?? "");
  const [isReopening, setIsReopening] = useState(false);
  const [isReopeningSaved, setIsReopeningSaved] = useState(false);
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const { user } = useAuthStore();
  const canValidate = ["ADMIN", "PATRON"].includes(user?.role ?? "");
  const createSituation = useCreateSituation(chantierId);
  const updateSituation = useUpdateSituation(chantierId);
  const situationAction = useSituationAction(chantierId);
  const billingAction = useFacturationAction(chantierId);
  const canReopen =
    ["ADMIN", "PATRON"].includes(user?.role ?? "") &&
    selected?.statut === "VALIDEE" &&
    Boolean(
      selected.facture &&
        ["ENVOYEE", "PARTIELLEMENT_ENCAISSEE", "EN_RETARD"].includes(
          selected.facture.statut,
        ) &&
        selected.facture.montantEncaisse === 0 &&
        selected.facture.encaissements.length === 0,
    );
  const editable =
    !isFinalized &&
    (!selected ||
      selected.statut === "BROUILLON" ||
      selected.statut === "A_CORRIGER" ||
      (canReopen && isReopening));
  const actionPending =
    createSituation.isPending ||
    updateSituation.isPending ||
    situationAction.isPending ||
    billingAction.isPending;
  const mutationError = createSituation.isError
    ? createSituation.error
    : updateSituation.isError
      ? updateSituation.error
      : situationAction.isError
        ? situationAction.error
        : null;

  function lines() {
    return tasks.map((task) => ({
      tacheId: task.id,
      avancementCumule: Math.min(
        avancementMax,
        Math.max(0, progress[task.id] ?? 0),
      ),
        commentaire: lineComments[task.id]?.trim() || undefined,
    }));
  }

  async function persistSituation() {
    const dto = { lignes: lines(), commentaire: comment };
    const situation = selected
      ? await updateSituation.mutateAsync({ situationId: selected.id, dto })
      : await createSituation.mutateAsync({ periode: period, ...dto });
    if (isReopening) {
      setIsReopening(false);
      setIsReopeningSaved(true);
    }
    return situation;
  }

  async function runWorkflow(action: "save" | "validate") {
    setWorkflowError(null);
    let saved = false;
    try {
      const situation = await persistSituation();
      saved = true;
      if (action === "validate") {
        await situationAction.mutateAsync({
          action: "validate",
          situationId: situation.id,
        });
      }
    } catch (error) {
      const message = getApiErrorMessage(error);
      setWorkflowError(
        action === "validate" && saved
          ? `Le brouillon a été enregistré, mais la validation a échoué : ${message}`
          : message,
      );
    }
  }

  if (tasks.length === 0)
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Ajoutez les tâches du devis avant de créer une situation.
      </p>
    );

  return (
    <div>
      <div className="overflow-x-auto rounded-md border border-[#DEDED6] bg-[#FFFEFA]">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-[#ECEBE5] font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-[#74766E]">
            <tr>
              <th className="px-4 py-3">Tâche</th>
              <th className="px-4 py-3 text-right">Vendu HT</th>
              <th className="px-4 py-3">Avancement cumulé</th>
              <th className="px-4 py-3 text-right">Facturable HT</th>
              <th className="px-4 py-3">Commentaire</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DEDED6]">
            {tasks.map((task) => {
              const line = selected?.lignes.find(
                (item) => item.tacheId === task.id,
              );
              return (
                <tr key={task.id}>
                  <td className="px-4 py-3 font-medium text-[#252823]">
                    {task.libelle}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#74766E]">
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
                        className="h-10 w-24 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
                      />
                      <span className="text-xs text-[#74766E]">%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#41443D]">
                    {line ? euro(line.montantFacturableHT) : "-"}
                  </td>
                  <td className="max-w-64 px-4 py-3 text-[#74766E]">
                    {editable ? (
                      <Input
                        value={lineComments[task.id] ?? ""}
                        onChange={(event) =>
                          setLineComments({
                            ...lineComments,
                            [task.id]: event.target.value,
                          })
                        }
                        maxLength={1000}
                        placeholder="Commentaire de la tâche"
                        aria-label={`Commentaire de ${task.libelle}`}
                        className="h-10 min-w-48 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
                      />
                    ) : (
                      line?.commentaire ?? "-"
                    )}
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
          className="mt-3 h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] focus-visible:ring-[#D86E3B]"
        />
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#74766E]">
          {selected ? (
            <span className="font-medium text-[#252823]">
              {situationLabel(selected.statut)}
            </span>
          ) : (
            "Nouvelle situation à préparer"
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {canReopen && !isReopening && !isReopeningSaved && (
            <Button
              variant="outline"
              className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
              onClick={() => setIsReopening(true)}
            >
              Modifier la situation
            </Button>
          )}
          {editable && (
            <>
              <Button
                variant="outline"
                className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
                disabled={actionPending}
                onClick={() => runWorkflow("save")}
              >
                <FileText />
                Enregistrer
              </Button>
              {canValidate && (
                <Button
                  className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
                  disabled={actionPending}
                  onClick={() => runWorkflow("validate")}
                >
                  <Check />
                  Valider
                </Button>
              )}
            </>
          )}
          {!isFinalized &&
            selected?.statut === "SOUMISE" &&
            canValidate && (
            <Button
              className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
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
      {(workflowError || mutationError) && (
        <p role="alert" className="mt-2 text-sm text-red-800">
          {workflowError ?? getApiErrorMessage(mutationError)}
        </p>
      )}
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
  const { user } = useAuthStore();
  const canManageBilling = ["ADMIN", "PATRON", "COMPTABLE"].includes(
    user?.role ?? "",
  );
  const today = new Date().toISOString().slice(0, 10);
  const [sendDate, setSendDate] = useState(
    () => facture?.dateEnvoi?.slice(0, 10) ?? today,
  );
  const [paymentDate, setPaymentDate] = useState(() =>
    facture?.dateDernierEncaissement?.slice(0, 10) ?? today,
  );
  const remaining = facture
    ? Math.max(0, facture.montantNetAPayer - facture.montantEncaisse)
    : 0;
  const isUnsent = Boolean(
    facture && ["BROUILLON", "ETABLIE"].includes(facture.statut),
  );
  const isSent = Boolean(
    facture &&
      [
        "ENVOYEE",
        "PARTIELLEMENT_ENCAISSEE",
        "EN_RETARD",
        "ENCAISSEE",
      ].includes(facture.statut),
  );
  const paymentLabel =
    facture && remaining === 0
      ? `Facture encaissée · ${euro(facture.montantEncaisse)} encaissé`
      : facture
        ? `Facture ${factureLabel(facture.statut).toLowerCase()} · ${euro(remaining)} reste à régler`
        : `Montant à facturer : ${euro(montantFacturableHT)} HT`;
  return (
    <div className="mt-5 rounded-lg border border-[#DEDED6] bg-[#F5EDE7] p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CircleDollarSign className="h-4 w-4 text-[#D86E3B]" />
            <p className="font-medium text-[#252823]">Facturation</p>
          </div>
          <p className="mt-1 text-sm text-[#41443D]">{paymentLabel}</p>
          {facture?.dateEnvoi && (
            <p className="mt-1 text-xs text-[#74766E]">
              Envoyée au client le{" "}
              {new Date(facture.dateEnvoi).toLocaleDateString("fr-FR")}
            </p>
          )}
          {facture?.statut === "ENCAISSEE" &&
            facture.dateDernierEncaissement && (
              <p className="mt-1 text-xs text-[#74766E]">
                Dernier encaissement le{" "}
                {new Date(
                  facture.dateDernierEncaissement,
                ).toLocaleDateString("fr-FR")}
              </p>
            )}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          {!facture ? (
            canManageBilling && (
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
            )
          ) : facture.statut !== "ENCAISSEE" &&
            facture.statut !== "ANNULEE" ? (
            <div className="flex flex-wrap items-end gap-3">
              {canManageBilling && isUnsent && (
                <>
                  <label className="text-xs font-medium text-[#41443D]">
                    Date d’envoi au client *
                    <input
                      type="date"
                      value={sendDate}
                      onChange={(event) => setSendDate(event.target.value)}
                      className="mt-1 block h-10 rounded-[4px] border border-[#DEDED6] bg-[#FFFEFA] px-2 text-sm font-normal text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#D86E3B]"
                      required
                    />
                  </label>
                  <Button
                    size="sm"
                    variant="outline"
                    className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
                    disabled={pending || !sendDate}
                    onClick={() =>
                      billingAction.mutate({
                        action: "send",
                        factureId: facture.id,
                        dateEnvoi: new Date(
                          `${sendDate}T12:00:00`,
                        ).toISOString(),
                      })
                    }
                  >
                    <Send />
                    Marquer envoyée au client
                  </Button>
                </>
              )}
              {canManageBilling && isSent && remaining > 0 && (
                <>
                  <label className="text-xs font-medium text-[#41443D]">
                    Date d’encaissement *
                    <input
                      type="date"
                      value={paymentDate}
                      onChange={(event) => setPaymentDate(event.target.value)}
                      className="mt-1 block h-10 rounded-[4px] border border-[#DEDED6] bg-[#FFFEFA] px-2 text-sm font-normal text-[#252823] focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-[#D86E3B]"
                      required
                    />
                  </label>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="min-h-10 rounded-[4px] border-[#DEDED6] bg-[#EAE9E3] text-[#252823] hover:bg-[#DEDED6]"
                    disabled={pending || !paymentDate}
                    onClick={() =>
                      billingAction.mutate({
                        action: "payment",
                        factureId: facture.id,
                        montant: remaining,
                        date: new Date(
                          `${paymentDate}T12:00:00`,
                        ).toISOString(),
                      })
                    }
                  >
                    <Wallet />
                    Enregistrer le solde
                  </Button>
                </>
              )}
            </div>
          ) : null}
        </div>
      </div>
      {billingAction.isError && (
        <p role="alert" className="mt-3 text-sm text-red-800">
          {getApiErrorMessage(billingAction.error)}
        </p>
      )}
    </div>
  );
}
