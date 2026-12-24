import { Input } from "@/components/ui/input";
import type { TacheChantier } from "@/features/chantier/types";
import { formatEuro, formatMonth } from "@/features/facturation/components/situation-formatters";
import type { Situation } from "@/features/facturation/types";

type SituationProgressDetailsProps = {
  selected: Situation | undefined;
  previous: Situation | undefined;
  tasks: TacheChantier[];
  progress: Record<string, number>;
  lineComments: Record<string, string>;
  editable: boolean;
  avancementMax: number;
  onProgressChange: (taskId: string, value: number) => void;
  onLineCommentChange: (taskId: string, value: string) => void;
};

export function SituationProgressDetails({
  selected,
  previous,
  tasks,
  progress,
  lineComments,
  editable,
  avancementMax,
  onProgressChange,
  onLineCommentChange,
}: SituationProgressDetailsProps) {
  if (tasks.length === 0) {
    return (
      <p className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Aucune tâche n’est configurée. Ajoutez les tâches du devis avant de
        préparer une situation.
      </p>
    );
  }

  return (
    <>
      {previous && (
        <p className="text-xs text-[#74766E]">
          Les cumuls validés de {formatMonth(previous.periode)} sont repris
          comme point de départ. Seules les évolutions de la période seront
          facturées.
        </p>
      )}
      {!selected && !previous && (
        <p className="text-xs text-[#74766E]">
          Première situation du chantier : le cumul précédent est de 0 %.
        </p>
      )}
      <div className="space-y-2">
        {tasks.map((task) => {
          const currentLine = selected?.lignes.find(
            (line) => line.tacheId === task.id,
          );
          const previousLine = previous?.lignes.find(
            (line) => line.tacheId === task.id,
          );
          return (
            <div
              key={task.id}
              className="grid gap-3 rounded-md border border-[#DEDED6] bg-[#FFFEFA] p-3 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-center"
            >
              <div className="min-w-0">
                <h3 className="truncate text-sm font-medium text-[#252823]">
                  {task.libelle}
                </h3>
                <p className="mt-1 text-xs text-[#74766E]">
                  Devis :{" "}
                  {task.prixVenduHT === null
                    ? "non renseigné"
                    : `${formatEuro(task.prixVenduHT)} HT`}
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  Cumul précédent :{" "}
                  {(previousLine?.avancementCumule ?? 0).toLocaleString(
                    "fr-FR",
                  )}{" "}
                  %
                </p>
                {(editable || currentLine?.commentaire) &&
                  (editable ? (
                    <Input
                      value={lineComments[task.id] ?? ""}
                      onChange={(event) =>
                        onLineCommentChange(task.id, event.target.value)
                      }
                      maxLength={1000}
                      placeholder="Commentaire (facultatif)"
                      aria-label={`Commentaire pour ${task.libelle}`}
                      className="mt-2 h-9 rounded-[4px] border-[#DEDED6] bg-[#F6F5F1] text-xs focus-visible:ring-[#D86E3B]"
                    />
                  ) : (
                    <p className="mt-2 text-xs text-[#74766E]">
                      {currentLine?.commentaire}
                    </p>
                  ))}
              </div>
              <label
                htmlFor={`progress-${task.id}`}
                className="flex items-center justify-between gap-2 text-xs font-medium text-[#41443D] sm:block"
              >
                Cumul atteint
                <span className="flex items-center gap-2 sm:mt-1.5">
                  <Input
                    id={`progress-${task.id}`}
                    type="number"
                    min={previousLine?.avancementCumule ?? 0}
                    max={avancementMax}
                    step="0.01"
                    disabled={!editable}
                    value={progress[task.id] ?? 0}
                    onChange={(event) =>
                      onProgressChange(task.id, Number(event.target.value))
                    }
                    aria-label={`Cumul atteint pour ${task.libelle}`}
                    className="h-10 w-24 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-right tabular-nums focus-visible:ring-[#D86E3B]"
                  />
                  <span className="text-[#74766E]">%</span>
                </span>
              </label>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-[#74766E]">
        Cumul maximum autorisé : {avancementMax.toLocaleString("fr-FR")} %.
        {editable && avancementMax < 100 && (
          <>
            {" "}
            Tâche terminée ? Indiquez {avancementMax.toLocaleString("fr-FR")} %.
            Le chantier sera affiché à 100 % dans le suivi de retenue après le
            règlement complet de la facture de retour de garantie. L’historique
            des situations conservera le cumul validé.
          </>
        )}
      </p>
    </>
  );
}
