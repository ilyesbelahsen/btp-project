import type { PointageDesktop } from "@/features/pointage/types";
import {
  deriveWorkerPointageStatuses,
  type WorkerPointageStatus,
} from "@/features/pointage/worker-pointage-status";
import type { PointageWorkerSummary } from "@/features/pointage/pointages-list.types";

type WorkerIdentity = {
  id: string;
  firstName: string;
  lastName: string;
};

export function groupPointagesByWorker(pointages: PointageDesktop[]) {
  const grouped = new Map<string, PointageDesktop[]>();
  for (const pointage of pointages) {
    const workerPointages = grouped.get(pointage.user.id) ?? [];
    workerPointages.push(pointage);
    grouped.set(pointage.user.id, workerPointages);
  }
  return grouped;
}

export function getVisiblePointageWorkers({
  workers,
  pointagesByWorker,
  search,
  statusFilter,
}: {
  workers: WorkerIdentity[];
  pointagesByWorker: Map<string, PointageDesktop[]>;
  search: string;
  statusFilter: WorkerPointageStatus | "TOUS";
}): PointageWorkerSummary[] {
  const normalizedSearch = search.trim().toLocaleLowerCase("fr");
  return workers
    .map((worker) => {
      const pointages = pointagesByWorker.get(worker.id) ?? [];
      return {
        ...worker,
        pointages,
        statuses: deriveWorkerPointageStatuses(pointages),
      };
    })
    .filter((worker) => {
      if (worker.pointages.length === 0) return false;
      const fullName = `${worker.lastName} ${worker.firstName}`.toLocaleLowerCase(
        "fr",
      );
      return (
        fullName.includes(normalizedSearch) &&
        (statusFilter === "TOUS" || worker.statuses.includes(statusFilter))
      );
    })
    .sort((left, right) => left.lastName.localeCompare(right.lastName, "fr"));
}
