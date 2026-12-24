"use client";

import {
  AlertTriangle,
  Building2,
  Clock3,
  MessageSquareText,
  XCircle,
} from "lucide-react";
import {
  POINTAGE_STATUS_LABELS,
  type PointageDesktop,
} from "@/features/pointage/types";
import { formatDurationMinutes, pointageMinutes } from "@/lib/precision";

const STATUS_STYLE: Record<PointageDesktop["status"], string> = {
  EN_COURS: "border-blue-200 bg-blue-50 text-blue-800",
  TERMINE: "border-stone-200 bg-stone-100 text-stone-700",
  SOUMIS: "border-amber-200 bg-amber-50 text-amber-800",
  REJETE: "border-red-200 bg-red-50 text-red-800",
  VALIDE: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

const ACTION_GUIDANCE: Partial<Record<PointageDesktop["status"], string>> = {
  TERMINE: "À soumettre par l’ouvrier.",
  SOUMIS: "À valider ou à rejeter.",
  REJETE: "À corriger puis à soumettre à nouveau.",
};

function formatDateTime(date: string) {
  const parsedDate = new Date(date);
  return {
    date: parsedDate.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    time: parsedDate.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export function PointageDetailsSummary({
  pointage,
}: {
  pointage: PointageDesktop;
}) {
  const { date, time } = formatDateTime(pointage.startTime);
  const duration = pointageMinutes(pointage);

  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-[4px] border px-2 py-1 text-xs font-semibold ${STATUS_STYLE[pointage.status]}`}
        >
          {POINTAGE_STATUS_LABELS[pointage.status]}
        </span>
        {pointage.correctedAt && (
          <span className="inline-flex items-center gap-1 text-xs text-amber-700">
            <AlertTriangle aria-hidden="true" className="size-3.5" />
            Corrigé
          </span>
        )}
      </div>
      <p className="text-sm font-semibold text-[#252823]">{date}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#41443D]">
        <span className="inline-flex items-center gap-1.5">
          <Clock3 aria-hidden="true" className="size-4 text-[#D86E3B]" />
          {time}
          {pointage.endTime
            ? ` – ${formatDateTime(pointage.endTime).time}`
            : " – pointage ouvert"}
        </span>
        {duration !== null && (
          <span className="font-semibold text-[#252823]">
            {formatDurationMinutes(duration)}
          </span>
        )}
      </div>
      <p className="inline-flex items-center gap-1.5 text-sm text-[#41443D]">
        <Building2 aria-hidden="true" className="size-4 text-[#74766E]" />
        {pointage.chantier.name}
      </p>
      {pointage.tachesLibelles && pointage.tachesLibelles.length > 0 && (
        <p className="text-xs text-[#41443D]">
          <span className="font-medium">Tâches réalisées :</span>{" "}
          {pointage.tachesLibelles.join(", ")}
        </p>
      )}
      {pointage.comment && (
        <p className="flex items-start gap-1.5 text-xs text-[#41443D]">
          <MessageSquareText
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          {pointage.comment}
        </p>
      )}
      {pointage.status === "REJETE" && pointage.rejectionReason && (
        <p className="flex items-start gap-1.5 rounded-md bg-red-50 p-2 text-xs text-red-700">
          <XCircle
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <span>
            <span className="font-semibold">Motif du rejet :</span>{" "}
            {pointage.rejectionReason}
          </span>
        </p>
      )}
      {ACTION_GUIDANCE[pointage.status] && (
        <p className="text-xs font-medium text-amber-800">
          {ACTION_GUIDANCE[pointage.status]}
        </p>
      )}
    </div>
  );
}
