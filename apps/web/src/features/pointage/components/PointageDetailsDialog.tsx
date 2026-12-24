"use client";

import { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { PointageDetailsHeader } from "@/features/pointage/components/PointageDetailsHeader";
import { PointageDetailsList } from "@/features/pointage/components/PointageDetailsList";
import type { PointageDesktop } from "@/features/pointage/types";

type WorkerDetails = {
  id: string;
  firstName: string;
  lastName: string;
};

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
  const submittedCount = pointages.filter(
    (pointage) => pointage.status === "SOUMIS",
  ).length;
  const inProgressCount = pointages.filter(
    (pointage) => pointage.status === "EN_COURS",
  ).length;
  const validatedCount = pointages.filter(
    (pointage) => pointage.status === "VALIDE",
  ).length;

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Fermer les détails des pointages"
        className="absolute inset-0 cursor-default bg-[#252823]/45"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="pointage-details-title"
        className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[#DEDED6] bg-[#F6F5F1] shadow-[0_12px_34px_rgba(37,40,35,0.12)]"
      >
        <PointageDetailsHeader
          workerName={`${worker.lastName.toLocaleUpperCase("fr")} ${worker.firstName}`}
          submittedCount={submittedCount}
          inProgressCount={inProgressCount}
          validatedCount={validatedCount}
          onClose={onClose}
        />
        <PointageDetailsList
          pointages={orderedPointages}
          canManage={canManage}
          selectedIds={selectedIds}
          pendingSelectedCount={pendingSelectedCount}
          isBatchPending={isBatchPending}
          onToggleSelect={onToggleSelect}
          onValidateBatch={onValidateBatch}
        />
        <footer className="flex justify-end border-t border-[#DEDED6] bg-[#FFFEFA] px-5 py-3 sm:px-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </footer>
      </section>
    </div>
  );
}
