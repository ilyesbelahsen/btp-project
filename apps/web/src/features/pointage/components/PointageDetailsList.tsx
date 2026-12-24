"use client";

import { CalendarDays } from "lucide-react";
import { PointageBatchActions } from "@/features/pointage/components/PointageBatchActions";
import { PointageDetailsItem } from "@/features/pointage/components/PointageDetailsItem";
import type { PointageDesktop } from "@/features/pointage/types";

export function PointageDetailsList({
  pointages,
  canManage,
  selectedIds,
  pendingSelectedCount,
  isBatchPending,
  onToggleSelect,
  onValidateBatch,
}: {
  pointages: PointageDesktop[];
  canManage: boolean;
  selectedIds: Set<string>;
  pendingSelectedCount: number;
  isBatchPending: boolean;
  onToggleSelect: (id: string) => void;
  onValidateBatch: () => void;
}) {
  return (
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
      {pointages.length === 0 ? (
        <div className="rounded-md border border-dashed border-[#DEDED6] bg-[#FFFEFA] p-8 text-center">
          <CalendarDays
            aria-hidden="true"
            className="mx-auto size-7 text-[#74766E]"
          />
          <p className="mt-2 text-sm font-medium text-[#41443D]">
            Aucun pointage sur cette période
          </p>
          <p className="mt-1 text-xs text-[#74766E]">
            Modifiez la période pour consulter son historique.
          </p>
        </div>
      ) : (
        pointages.map((pointage) => (
          <PointageDetailsItem
            key={pointage.id}
            pointage={pointage}
            canManage={canManage}
            selected={selectedIds.has(pointage.id)}
            onToggleSelect={() => onToggleSelect(pointage.id)}
          />
        ))
      )}
    </div>
  );
}
