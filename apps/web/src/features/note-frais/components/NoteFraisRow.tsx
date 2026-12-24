"use client";

import { formatDate, formatEur } from "@/features/depense/components/formatters";
import {
  NOTE_FRAIS_CATEGORIE_LABELS,
  NOTE_FRAIS_STATUT_LABELS,
  type NoteFrais,
} from "@/features/note-frais/types";
import { NoteFraisRowActions } from "./NoteFraisRowActions";
import { NoteFraisRowHistory } from "./NoteFraisRowHistory";

const STATUS_CLASSES = {
  EN_ATTENTE: "border-amber-200 bg-amber-50 text-amber-800",
  ACCEPTEE: "border-blue-200 bg-blue-50 text-blue-800",
  REJETEE: "border-red-200 bg-red-50 text-red-800",
  REMBOURSEE: "border-emerald-200 bg-emerald-50 text-emerald-800",
} as const;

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
              className={`rounded-[4px] border px-2 py-0.5 text-xs font-semibold ${STATUS_CLASSES[noteFrais.statut]}`}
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
      <NoteFraisRowActions
        noteFrais={noteFrais}
        canValidate={canValidate}
        readOnly={readOnly}
      />
      {!readOnly && <NoteFraisRowHistory noteFrais={noteFrais} />}
    </article>
  );
}
