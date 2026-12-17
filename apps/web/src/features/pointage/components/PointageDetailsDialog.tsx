"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  Clock3,
  MessageSquareText,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PointageActions } from "@/features/pointage/components/PointageActions";
import { PointageBatchActions } from "@/features/pointage/components/PointageBatchActions";
import { PointageEditForm } from "@/features/pointage/components/PointageEditForm";
import { PointageRejectionForm } from "@/features/pointage/components/PointageRejectionForm";
import {
  POINTAGE_STATUS_LABELS,
  type PointageDesktop,
} from "@/features/pointage/types";
import { formatDurationMinutes, pointageMinutes } from "@/lib/precision";

type WorkerDetails = {
  id: string;
  firstName: string;
  lastName: string;
};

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

export function PointageDetailsDialog({
  worker,
  pointages,
  canManage,
  selectedIds,
  pendingSelectedCount,
  isBatchPending,
  onClose,
  onToggleSelect,
  onValidateBatch,
}: {
  worker: WorkerDetails;
  pointages: PointageDesktop[];
  canManage: boolean;
  selectedIds: Set<string>;
  pendingSelectedCount: number;
  isBatchPending: boolean;
  onClose: () => void;
  onToggleSelect: (id: string) => void;
  onValidateBatch: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const orderedPointages = useMemo(
    () =>
      [...pointages].sort((left, right) => {
        const actionOrder = (status: PointageDesktop["status"]) =>
          status === "SOUMIS"
            ? 0
            : ["TERMINE", "REJETE"].includes(status)
              ? 1
              : 2;
        return (
          actionOrder(left.status) - actionOrder(right.status) ||
          new Date(right.startTime).getTime() -
            new Date(left.startTime).getTime()
        );
      }),
    [pointages],
  );

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const submittedCount = pointages.filter(
    (pointage) => pointage.status === "SOUMIS",
  ).length;
  const inProgressCount = pointages.filter(
    (pointage) => pointage.status === "EN_COURS",
  ).length;
  const validatedCount = pointages.filter(
    (pointage) => pointage.status === "VALIDE",
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Fermer les détails des pointages"
        className="absolute inset-0 cursor-default bg-stone-950/45"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="pointage-details-title"
        className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-stone-200 bg-stone-50 shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-stone-200 bg-white px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">
              Détail des pointages
            </p>
            <h2
              id="pointage-details-title"
              className="mt-1 truncate text-xl font-semibold text-stone-950"
            >
              {worker.lastName.toLocaleUpperCase("fr")} {worker.firstName}
            </h2>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-orange-50 px-2.5 py-1 font-medium text-orange-800">
                {submittedCount} à valider
              </span>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-800">
                {inProgressCount} en cours
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">
                {validatedCount} validé{validatedCount === 1 ? "" : "s"}
              </span>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            autoFocus
            aria-label="Fermer"
            onClick={onClose}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </header>

        <div className="space-y-3 overflow-y-auto p-4 sm:p-6">
          {pendingSelectedCount > 0 && (
            <PointageBatchActions
              selectedCount={pendingSelectedCount}
              isPending={isBatchPending}
              onClear={() => {
                for (const pointage of pointages) {
                  if (selectedIds.has(pointage.id)) onToggleSelect(pointage.id);
                }
              }}
              onValidate={onValidateBatch}
            />
          )}

          {orderedPointages.length === 0 ? (
            <div className="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center">
              <CalendarDays
                aria-hidden="true"
                className="mx-auto size-7 text-stone-400"
              />
              <p className="mt-2 text-sm font-medium text-stone-700">
                Aucun pointage sur cette période
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Modifiez la période pour consulter son historique.
              </p>
            </div>
          ) : (
            orderedPointages.map((pointage) => {
              const { date, time } = formatDateTime(pointage.startTime);
              const duration = pointageMinutes(pointage);
              const isReviewable = canManage && pointage.status === "SOUMIS";
              const isRejecting = rejectingId === pointage.id;

              return (
                <article
                  key={pointage.id}
                  className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  {editingId === pointage.id ? (
                    <PointageEditForm
                      pointage={pointage}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[pointage.status]}`}
                            >
                              {POINTAGE_STATUS_LABELS[pointage.status]}
                            </span>
                            {pointage.correctedAt && (
                              <span className="inline-flex items-center gap-1 text-xs text-amber-700">
                                <AlertTriangle
                                  aria-hidden="true"
                                  className="size-3.5"
                                />
                                Corrigé
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-stone-900">
                            {date}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-600">
                            <span className="inline-flex items-center gap-1.5">
                              <Clock3
                                aria-hidden="true"
                                className="size-4 text-orange-700"
                              />
                              {time}
                              {pointage.endTime
                                ? ` – ${formatDateTime(pointage.endTime).time}`
                                : " – pointage ouvert"}
                            </span>
                            {duration !== null && (
                              <span className="font-semibold text-stone-900">
                                {formatDurationMinutes(duration)}
                              </span>
                            )}
                          </div>
                          <p className="inline-flex items-center gap-1.5 text-sm text-stone-600">
                            <Building2
                              aria-hidden="true"
                              className="size-4 text-stone-400"
                            />
                            {pointage.chantier.name}
                          </p>
                          {pointage.tachesLibelles &&
                            pointage.tachesLibelles.length > 0 && (
                              <p className="text-xs text-stone-600">
                                <span className="font-medium">
                                  Tâches réalisées :
                                </span>{" "}
                                {pointage.tachesLibelles.join(", ")}
                              </p>
                            )}
                          {pointage.comment && (
                            <p className="flex items-start gap-1.5 text-xs text-stone-600">
                              <MessageSquareText
                                aria-hidden="true"
                                className="mt-0.5 size-3.5 shrink-0"
                              />
                              {pointage.comment}
                            </p>
                          )}
                          {pointage.status === "REJETE" &&
                            pointage.rejectionReason && (
                              <p className="flex items-start gap-1.5 rounded-md bg-red-50 p-2 text-xs text-red-700">
                                <XCircle
                                  aria-hidden="true"
                                  className="mt-0.5 size-3.5 shrink-0"
                                />
                                <span>
                                  <span className="font-semibold">
                                    Motif du rejet :
                                  </span>{" "}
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

                        <div className="flex shrink-0 items-center gap-2">
                          {isReviewable && (
                            <input
                              type="checkbox"
                              className="size-4 rounded border-stone-300 accent-orange-700"
                              checked={selectedIds.has(pointage.id)}
                              onChange={() => onToggleSelect(pointage.id)}
                              aria-label={`Sélectionner le pointage du ${date} pour validation`}
                            />
                          )}
                          <PointageActions
                            pointage={pointage}
                            canManage={canManage}
                            showStatus={false}
                            statusClass=""
                            statusLabel=""
                            onEdit={() => setEditingId(pointage.id)}
                            onToggleReject={() =>
                              setRejectingId(isRejecting ? null : pointage.id)
                            }
                          />
                        </div>
                      </div>
                      {isRejecting && isReviewable && (
                        <div className="mt-4 border-t border-stone-200 pt-3">
                          <PointageRejectionForm pointageId={pointage.id} />
                        </div>
                      )}
                    </>
                  )}
                </article>
              );
            })
          )}
        </div>

        <footer className="flex justify-end border-t border-stone-200 bg-white px-5 py-3 sm:px-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </footer>
      </section>
    </div>
  );
}
