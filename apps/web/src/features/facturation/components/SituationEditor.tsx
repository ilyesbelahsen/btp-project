"use client";

import { SituationBillingPanel } from "@/features/facturation/components/SituationBillingPanel";
import { SituationEditorHeader } from "@/features/facturation/components/SituationEditorHeader";
import { SituationEditorNotices } from "@/features/facturation/components/SituationEditorNotices";
import { SituationProgressDetails } from "@/features/facturation/components/SituationProgressDetails";
import { SituationReviewActions } from "@/features/facturation/components/SituationReviewActions";
import { SituationWorkflowControls } from "@/features/facturation/components/SituationWorkflowControls";
import { useSituationProgress } from "@/features/facturation/hooks/useSituationProgress";
import { useSituationWorkflow } from "@/features/facturation/hooks/useSituationWorkflow";
import type { TacheChantier } from "@/features/chantier/types";
import type { Situation } from "@/features/facturation/types";

type SituationEditorProps = {
  chantierId: string;
  period: string;
  selected: Situation | undefined;
  previous: Situation | undefined;
  tasks: TacheChantier[];
  avancementMax: number;
  rulesAvailable: boolean;
  isFinalized: boolean;
};

export function SituationEditor({
  chantierId,
  period,
  selected,
  previous,
  tasks,
  avancementMax,
  rulesAvailable,
  isFinalized,
}: SituationEditorProps) {
  const progressState = useSituationProgress(selected, previous, tasks);
  const workflow = useSituationWorkflow({
    chantierId,
    period,
    selected,
    tasks,
    progress: progressState.progress,
    lineComments: progressState.lineComments,
    comment: progressState.comment,
    isFinalized,
    rulesAvailable,
  });

  return (
    <section className="overflow-hidden rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <SituationEditorHeader selected={selected} period={period} />
      <div className="space-y-4 p-4 sm:p-5">
        <SituationEditorNotices
          selected={selected}
          isFinalized={isFinalized}
          avancementMax={avancementMax}
          rulesAvailable={rulesAvailable}
        />
        <SituationProgressDetails
          selected={selected}
          previous={previous}
          tasks={tasks}
          progress={progressState.progress}
          lineComments={progressState.lineComments}
          editable={workflow.editable}
          avancementMax={avancementMax}
          onProgressChange={(taskId, value) =>
            progressState.setProgress((current) => ({
              ...current,
              [taskId]: value,
            }))
          }
          onLineCommentChange={(taskId, value) =>
            progressState.setLineComments((current) => ({
              ...current,
              [taskId]: value,
            }))
          }
        />
        <SituationWorkflowControls
          selected={selected}
          editable={workflow.editable}
          taskCount={tasks.length}
          isReopening={workflow.isReopening}
          canReopen={workflow.canReopen}
          canValidate={workflow.canValidate}
          isConducteur={workflow.isConducteur}
          isFinalized={isFinalized}
          actionPending={workflow.actionPending}
          comment={progressState.comment}
          onCommentChange={progressState.setComment}
          onCancelReopening={() => workflow.setIsReopening(false)}
          onSave={() => void workflow.runWorkflow("save")}
          onSubmit={() => void workflow.runWorkflow("submit")}
          onValidate={() => void workflow.runWorkflow("validate")}
          onReopen={() => workflow.setIsReopening(true)}
        />
        <SituationReviewActions
          selected={selected}
          canValidate={workflow.canValidate}
          canEditRole={workflow.canEditRole}
          isFinalized={isFinalized}
          actionPending={workflow.actionPending}
          isAskingCorrection={workflow.isAskingCorrection}
          correctionReason={workflow.correctionReason}
          workflowError={workflow.workflowError}
          mutationError={workflow.mutationError}
          onValidate={workflow.validateSubmittedSituation}
          onAskCorrection={() => workflow.setIsAskingCorrection(true)}
          onCorrectionReasonChange={workflow.setCorrectionReason}
          onRequestCorrection={workflow.requestCorrection}
          onCancelCorrection={() => workflow.setIsAskingCorrection(false)}
        />
      </div>
      {selected?.statut === "VALIDEE" && (
        <div className="border-t border-[#DEDED6] p-4 sm:p-5">
          <SituationBillingPanel
            key={`${selected.facture?.id ?? "sans-facture"}-${selected.facture?.montantEncaisse ?? 0}-${selected.facture?.statut ?? ""}`}
            chantierId={chantierId}
            period={period}
            facture={selected.facture}
            situationId={selected.id}
            montantFacturableHT={selected.montantFacturableHT}
          />
        </div>
      )}
    </section>
  );
}