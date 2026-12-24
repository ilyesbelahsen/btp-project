import { useState } from "react";
import type { TacheChantier } from "@/features/chantier/types";
import type { Situation } from "@/features/facturation/types";

function initialProgress(
  selected: Situation | undefined,
  previous: Situation | undefined,
  tasks: TacheChantier[],
) {
  const progress: Record<string, number> = {};
  for (const task of tasks) progress[task.id] = 0;
  for (const line of (selected ?? previous)?.lignes ?? []) {
    progress[line.tacheId] = line.avancementCumule;
  }
  return progress;
}

export function useSituationProgress(
  selected: Situation | undefined,
  previous: Situation | undefined,
  tasks: TacheChantier[],
) {
  const [progress, setProgress] = useState(() =>
    initialProgress(selected, previous, tasks),
  );
  const [lineComments, setLineComments] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (selected?.lignes ?? []).map((line) => [
        line.tacheId,
        line.commentaire ?? "",
      ]),
    ),
  );
  const [comment, setComment] = useState(selected?.commentaire ?? "");

  return {
    progress,
    setProgress,
    lineComments,
    setLineComments,
    comment,
    setComment,
  };
}
