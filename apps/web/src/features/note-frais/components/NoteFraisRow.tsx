"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useControleNoteFrais,
  useRembourserNoteFrais,
} from "@/features/note-frais/hooks/useNotesFrais";
import {
  formatDate,
  formatEur,
} from "@/features/depense/components/formatters";
import {
  NOTE_FRAIS_CATEGORIE_LABELS,
  NOTE_FRAIS_STATUT_LABELS,
  type NoteFrais,
} from "@/features/note-frais/types";

function localDate() {
  const today = new Date();
  return new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

export function NoteFraisRow({
  noteFrais,
  canValidate,
  showChantierName = true,
  readOnly = false,
}: {
  noteFrais: NoteFrais;
  canValidate: boolean;
  showChantierName?: boolean;
  readOnly?: boolean;
}) {
  const [showRejection, setShowRejection] = useState(false);
  const [motifRejet, setMotifRejet] = useState("");
  const [dateRemboursement, setDateRemboursement] = useState(localDate);
  const control = useControleNoteFrais();
  const reimbursement = useRembourserNoteFrais();
  const statusClass = {
    EN_ATTENTE: "border-amber-200 bg-amber-50 text-amber-800",
    ACCEPTEE: "border-blue-200 bg-blue-50 text-blue-800",
    REJETEE: "border-red-200 bg-red-50 text-red-800",
    REMBOURSEE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  }[noteFrais.statut];

  function accept() {
    control.mutate({ id: noteFrais.id, dto: { statut: "ACCEPTEE" } });
  }

  function reject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = motifRejet.trim();
    if (reason.length < 3) return;
    control.mutate(
      { id: noteFrais.id, dto: { statut: "REJETEE", motifRejet: reason } },
      { onSuccess: () => setShowRejection(false) },
    );
  }

  function markReimbursed(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dateRemboursement) return;
    reimbursement.mutate({
      id: noteFrais.id,
      dateRemboursement,
    });
  }

  return (
    <article
      id={`note-frais-${noteFrais.id}`}
      className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-sm bg-[#F5EDE7] px-1.5 py-0.5 text-xs font-medium text-[#41443D]">
              {NOTE_FRAIS_CATEGORIE_LABELS[noteFrais.categorie]}
            </span>
            <span className="text-xs text-[#74766E]">
              {formatDate(noteFrais.date)}
            </span>
            <span
              className={`rounded-[4px] border px-2 py-0.5 text-xs font-semibold ${statusClass}`}
              aria-live="polite"
            >
              {NOTE_FRAIS_STATUT_LABELS[noteFrais.statut]}
            </span>
          </div>
          <h3 className="mt-2 truncate text-sm font-medium text-[#252823]">
            {showChantierName ? noteFrais.chantier.name : noteFrais.description}
          </h3>
          <p className="mt-0.5 text-xs text-[#74766E]">
            Déclarée par {noteFrais.declarant.firstName}{" "}
            {noteFrais.declarant.lastName}
          </p>
          {showChantierName && (
            <p className="mt-2 whitespace-pre-wrap text-sm text-[#41443D]">
              {noteFrais.description}
            </p>
          )}
        </div>
        <strong className="shrink-0 text-sm tabular-nums text-[#252823]">
          {formatEur(noteFrais.montant)}
        </strong>
      </div>

      {noteFrais.motifRejet && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-800">
          Motif du rejet : {noteFrais.motifRejet}
        </p>
      )}
      {noteFrais.dateRemboursement && (
        <p className="mt-3 text-xs text-[#74766E]">
          Remboursée le {formatDate(noteFrais.dateRemboursement)}
        </p>
      )}
      {noteFrais.justificatif && (
        <a
          href={noteFrais.justificatif.downloadUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex max-w-full text-xs font-medium text-[#B65328] underline underline-offset-2 hover:text-[#252823]"
        >
          <span className="truncate">
            Consulter le justificatif — {noteFrais.justificatif.fileName}
          </span>
        </a>
      )}

      {!readOnly && canValidate && noteFrais.statut === "EN_ATTENTE" && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DEDED6] pt-3">
          <Button
            size="sm"
            className="rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
            disabled={control.isPending}
            onClick={accept}
          >
            Valider
          </Button>
          {!showRejection && (
            <Button
              size="sm"
              variant="outline"
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
              disabled={control.isPending}
              onClick={() => setShowRejection(true)}
            >
              Rejeter
            </Button>
          )}
          {showRejection && (
            <form
              onSubmit={reject}
              className="flex min-w-0 flex-1 flex-wrap gap-2"
            >
              <Input
                value={motifRejet}
                onChange={(event) => setMotifRejet(event.target.value)}
                maxLength={500}
                minLength={3}
                required
                placeholder="Motif du rejet (obligatoire)"
                aria-label="Motif du rejet"
                className="min-w-48 flex-1 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
              />
              <Button
                type="submit"
                size="sm"
                variant="destructive"
                disabled={control.isPending || motifRejet.trim().length < 3}
              >
                Confirmer le rejet
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowRejection(false)}
              >
                Annuler
              </Button>
            </form>
          )}
        </div>
      )}
      {!readOnly && canValidate && noteFrais.statut === "ACCEPTEE" && (
        <form
          onSubmit={markReimbursed}
          className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
            Date du remboursement *
            <Input
              type="date"
              value={dateRemboursement}
              onChange={(event) => setDateRemboursement(event.target.value)}
              required
              aria-label="Date du remboursement"
              className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
            />
          </label>
          <Button
            type="submit"
            size="sm"
            className="rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
            disabled={reimbursement.isPending || !dateRemboursement}
          >
            {reimbursement.isPending ? "Enregistrement…" : "Marquer remboursée"}
          </Button>
        </form>
      )}
      {!readOnly && (control.isError || reimbursement.isError) && (
        <p role="alert" className="mt-3 text-xs text-red-700">
          L&apos;action n&apos;a pas abouti. Vérifiez vos droits et réessayez.
        </p>
      )}
      {!readOnly && noteFrais.historique.length > 1 && (
        <details className="mt-3 border-t border-[#DEDED6] pt-3">
          <summary className="cursor-pointer text-xs font-medium text-[#41443D]">
            Historique des décisions
          </summary>
          <ul className="mt-2 space-y-1.5">
            {noteFrais.historique.map((entry) => (
              <li key={entry.id} className="text-xs text-[#74766E]">
                {NOTE_FRAIS_STATUT_LABELS[entry.statut]} —{" "}
                {entry.auteur.firstName} {entry.auteur.lastName},{" "}
                {formatDate(entry.createdAt)}
                {entry.motif ? ` — ${entry.motif}` : ""}
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}
