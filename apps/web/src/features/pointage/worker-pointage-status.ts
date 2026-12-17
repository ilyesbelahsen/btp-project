import type { PointageDesktop } from "@/features/pointage/types";

export type WorkerPointageStatus = "A_VALIDER" | "EN_COURS" | "VALIDE";

export function deriveWorkerPointageStatuses(
  pointages: PointageDesktop[],
): WorkerPointageStatus[] {
  const hasSubmittedPointage = pointages.some(
    (pointage) => pointage.status === "SOUMIS",
  );
  const hasActivePointage = pointages.some(
    (pointage) => pointage.status === "EN_COURS",
  );
  const hasValidatedPointage = pointages.some(
    (pointage) => pointage.status === "VALIDE",
  );

  const statuses: WorkerPointageStatus[] = [];
  if (hasSubmittedPointage) statuses.push("A_VALIDER");
  if (hasValidatedPointage && !hasSubmittedPointage) statuses.push("VALIDE");
  if (hasActivePointage) statuses.push("EN_COURS");

  return statuses;
}

export const WORKER_POINTAGE_STATUS_LABELS: Record<
  WorkerPointageStatus,
  string
> = {
  A_VALIDER: "À valider",
  EN_COURS: "En cours",
  VALIDE: "Validé",
};
