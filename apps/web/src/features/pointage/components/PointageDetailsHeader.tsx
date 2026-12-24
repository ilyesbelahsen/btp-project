"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PointageDetailsHeader({
  workerName,
  submittedCount,
  inProgressCount,
  validatedCount,
  onClose,
}: {
  workerName: string;
  submittedCount: number;
  inProgressCount: number;
  validatedCount: number;
  onClose: () => void;
}) {
  return (
    <header className="flex items-start justify-between gap-4 border-b border-[#DEDED6] bg-[#FFFEFA] px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]">
          <span aria-hidden="true" className="h-px w-5 bg-[#D86E3B]" />
          Détail des pointages
        </p>
        <h2
          id="pointage-details-title"
          className="mt-1 truncate text-xl font-medium tracking-[-0.035em] text-[#252823]"
        >
          {workerName}
        </h2>
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <span className="rounded-[4px] border border-amber-200 bg-amber-50 px-2 py-1 font-medium text-amber-800">
            {submittedCount} à valider
          </span>
          <span className="rounded-[4px] border border-blue-200 bg-blue-50 px-2 py-1 font-medium text-blue-800">
            {inProgressCount} en cours
          </span>
          <span className="rounded-[4px] border border-emerald-200 bg-emerald-50 px-2 py-1 font-medium text-emerald-800">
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
  );
}
