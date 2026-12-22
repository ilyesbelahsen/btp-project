"use client";

import { ChevronRight, Clock3, ClipboardCheck } from "lucide-react";
import type { PointageDesktop } from "@/features/pointage/types";
import {
  WORKER_POINTAGE_STATUS_LABELS,
  type WorkerPointageStatus,
} from "@/features/pointage/worker-pointage-status";

type WorkerSummary = {
  id: string;
  firstName: string;
  lastName: string;
  pointages: PointageDesktop[];
  statuses: WorkerPointageStatus[];
};

const STATUS_STYLE: Record<WorkerPointageStatus, string> = {
  EN_COURS: "border-blue-200 bg-blue-50 text-blue-800",
  A_VALIDER: "border-amber-200 bg-amber-50 text-amber-800",
  VALIDE: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export function PointageWorkerRow({
  worker,
  onClick,
}: {
  worker: WorkerSummary;
  onClick: () => void;
}) {
  const activePointage = worker.pointages.find(
    (pointage) => pointage.status === "EN_COURS",
  );
  const submittedCount = worker.pointages.filter(
    (pointage) => pointage.status === "SOUMIS",
  ).length;
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col gap-3 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4 py-4 text-left transition-colors duration-150 hover:bg-[#EAE9E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D86E3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F1] sm:flex-row sm:items-center sm:justify-between"
      aria-label={`Ouvrir les pointages de ${worker.firstName} ${worker.lastName}`}
    >
      <div className="min-w-0">
        <p className="truncate font-semibold text-[#252823]">
          {worker.lastName.toLocaleUpperCase("fr")} {worker.firstName}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#74766E]">
          <span>
            {worker.pointages.length} pointage
            {worker.pointages.length === 1 ? "" : "s"} sur la période
          </span>
          {activePointage && (
            <span className="inline-flex items-center gap-1 text-blue-700">
              <Clock3 aria-hidden="true" className="size-3.5" />
              {activePointage.chantier.name}
            </span>
          )}
          {submittedCount > 0 && (
            <span className="inline-flex items-center gap-1 text-amber-700">
              <ClipboardCheck aria-hidden="true" className="size-3.5" />
              {submittedCount} à valider
            </span>
          )}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="flex flex-wrap gap-2">
          {worker.statuses.length > 0 ? (
            worker.statuses.map((status) => (
              <span
                key={status}
                className={`rounded-[4px] border px-2 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}
              >
                {WORKER_POINTAGE_STATUS_LABELS[status]}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#74766E]">
              Aucun pointage enregistré
            </span>
          )}
        </div>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-[#74766E] transition-transform group-hover:translate-x-0.5"
        />
      </div>
    </button>
  );
}
