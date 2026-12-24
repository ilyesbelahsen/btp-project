"use client";

import { Users } from "lucide-react";
import { PointageWorkerRow } from "@/features/pointage/components/PointageWorkerRow";
import type { PointageWorkerSummary } from "@/features/pointage/pointages-list.types";

function PointageWorkerSkeleton() {
  return (
    <div className="flex animate-pulse items-center justify-between rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4 py-4 motion-reduce:animate-none">
      <div className="space-y-2">
        <div className="h-4 w-44 rounded bg-[#EAE9E3]" />
        <div className="h-3 w-28 rounded bg-[#EEEDE7]" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-24 rounded-[4px] bg-[#EAE9E3]" />
        <div className="h-6 w-20 rounded-[4px] bg-[#EEEDE7]" />
      </div>
    </div>
  );
}

export function PointageWorkersList({
  workers,
  isLoading,
  isError,
  onSelect,
}: {
  workers: PointageWorkerSummary[];
  isLoading: boolean;
  isError: boolean;
  onSelect: (workerId: string) => void;
}) {
  return (
    <section className="space-y-2" aria-label="Liste des ouvriers">
      {isLoading && (
        <>
          <PointageWorkerSkeleton />
          <PointageWorkerSkeleton />
          <PointageWorkerSkeleton />
        </>
      )}
      {isError && (
        <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Impossible de charger les ouvriers ou leurs pointages.
        </p>
      )}
      {!isLoading && !isError && workers.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] py-16 text-center">
          <div className="rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
            <Users aria-hidden="true" className="size-7" />
          </div>
          <p className="text-sm font-medium text-[#41443D]">
            Aucun ouvrier ne correspond aux filtres.
          </p>
        </div>
      )}
      {!isLoading &&
        !isError &&
        workers.map((worker) => (
          <PointageWorkerRow
            key={worker.id}
            worker={worker}
            onClick={() => onSelect(worker.id)}
          />
        ))}
    </section>
  );
}
