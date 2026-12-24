"use client";

import { useState } from "react";
import { PointageActions } from "@/features/pointage/components/PointageActions";
import { PointageEditForm } from "@/features/pointage/components/PointageEditForm";
import { PointageRejectionForm } from "@/features/pointage/components/PointageRejectionForm";
import { PointageDetailsSummary } from "@/features/pointage/components/PointageDetailsSummary";
import type { PointageDesktop } from "@/features/pointage/types";

export function PointageDetailsItem({
  pointage,
  canManage,
  selected,
  onToggleSelect,
}: {
  pointage: PointageDesktop;
  canManage: boolean;
  selected: boolean;
  onToggleSelect: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const isReviewable = canManage && pointage.status === "SOUMIS";

  return (
    <article className="rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      {editing ? (
        <PointageEditForm pointage={pointage} onCancel={() => setEditing(false)} />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <PointageDetailsSummary pointage={pointage} />
            <div className="flex shrink-0 items-center gap-2">
              {isReviewable && (
                <input
                  type="checkbox"
                  className="size-4 rounded border-[#DEDED6] accent-[#D86E3B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
                  checked={selected}
                  onChange={onToggleSelect}
                  aria-label={`Sélectionner le pointage du ${new Date(pointage.startTime).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} pour validation`}
                />
              )}
              <PointageActions
                pointage={pointage}
                canManage={canManage}
                showStatus={false}
                statusClass=""
                statusLabel=""
                onEdit={() => setEditing(true)}
                onToggleReject={() => setRejecting((value) => !value)}
              />
            </div>
          </div>
          {rejecting && isReviewable && (
            <div className="mt-4 border-t border-[#DEDED6] pt-3">
              <PointageRejectionForm pointageId={pointage.id} />
            </div>
          )}
        </>
      )}
    </article>
  );
}
