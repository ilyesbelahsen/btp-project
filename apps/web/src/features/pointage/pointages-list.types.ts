import type { PointageDesktop } from "@/features/pointage/types";
import type { WorkerPointageStatus } from "@/features/pointage/worker-pointage-status";

export type PointageWorkerSummary = {
  id: string;
  firstName: string;
  lastName: string;
  pointages: PointageDesktop[];
  statuses: WorkerPointageStatus[];
};
