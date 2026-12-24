"use client";

import type { RetourGarantieStatus } from "@/features/facturation/types";

export function ReturnGuaranteeEligibility({
  status,
}: {
  status: RetourGarantieStatus;
}) {
  const tasksBelowThreshold = status.taches.filter(
    (task) => task.avancementCumule < status.avancementMax,
  );

  if (status.eligible) return null;

  return (
    <div className="mt-4 rounded-md bg-[#F6F5F1] p-3">
      <p className="text-sm font-medium text-[#252823]">
        En attente de l’avancement final
      </p>
      <p className="mt-1 text-xs leading-5 text-[#74766E]">
        Chaque tâche doit atteindre{" "}
        {status.avancementMax.toLocaleString("fr-FR")} % pour débloquer la
        facture de restitution.
      </p>
      {tasksBelowThreshold.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer text-xs font-medium text-[#B65326]">
            Voir les {tasksBelowThreshold.length} tâche
            {tasksBelowThreshold.length > 1 ? "s" : ""} restantes
          </summary>
          <ul className="mt-2 space-y-1">
            {tasksBelowThreshold.map((task) => (
              <li
                key={task.id}
                className="flex justify-between gap-3 text-xs text-[#41443D]"
              >
                <span>{task.libelle}</span>
                <span className="shrink-0 tabular-nums text-[#74766E]">
                  {task.avancementCumule.toLocaleString("fr-FR")} %
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
