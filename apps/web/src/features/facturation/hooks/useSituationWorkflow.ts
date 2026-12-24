import { useState, type FormEvent } from "react";
import { useAuthStore } from "@/stores/auth.store";
import type { TacheChantier } from "@/features/chantier/types";
import {
  useCreateSituation,
  useSituationAction,
  useUpdateSituation,
} from "@/features/facturation/hooks/useSituations";
import { getFacturationErrorMessage } from "@/features/facturation/components/situation-formatters";
import {
  canEditSituationStatus,
  canReopenSituation,
  createSituationLines,
} from "@/features/facturation/situation-workflow.utils";
import type { Situation } from "@/features/facturation/types";

type UseSituationWorkflowParams = {
  chantierId: string;
  period: string;
  selected: Situation | undefined;
  tasks: TacheChantier[];
  progress: Record<string, number>;
  lineComments: Record<string, string>;
  comment: string;
  isFinalized: boolean;
  rulesAvailable: boolean;
};

export function useSituationWorkflow({
  chantierId,
  period,
  selected,
  tasks,
  progress,
  lineComments,
  comment,
  isFinalized,
  rulesAvailable,
}: UseSituationWorkflowParams) {
  const user = useAuthStore((state) => state.user);
  const canValidate = ["ADMIN", "PATRON"].includes(user?.role ?? "");
  const canEditRole = ["ADMIN", "PATRON", "CONDUCTEUR"].includes(
    user?.role ?? "",
  );
  const createSituation = useCreateSituation(chantierId);
  const updateSituation = useUpdateSituation(chantierId);
  const situationAction = useSituationAction(chantierId);
  const [isReopening, setIsReopening] = useState(false);
  const [isAskingCorrection, setIsAskingCorrection] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const canReopen = canReopenSituation(canValidate, selected);
  const editable =
    rulesAvailable &&
    !isFinalized &&
    canEditRole &&
    canEditSituationStatus(selected, canReopen, isReopening);
  const actionPending =
    createSituation.isPending ||
    updateSituation.isPending ||
    situationAction.isPending;
  const mutationError = createSituation.isError
    ? createSituation.error
    : updateSituation.isError
      ? updateSituation.error
      : situationAction.isError
        ? situationAction.error
        : null;

  const saveSituation = async () => {
    const dto = {
      lignes: createSituationLines(tasks, progress, lineComments),
      commentaire: comment,
    };
    return selected
      ? updateSituation.mutateAsync({ situationId: selected.id, dto })
      : createSituation.mutateAsync({ periode: period, ...dto });
  };

  const runWorkflow = async (action: "save" | "submit" | "validate") => {
    setWorkflowError(null);
    let saved = false;
    try {
      const situation = await saveSituation();
      saved = true;
      if (action === "submit" || action === "validate") {
        await situationAction.mutateAsync({
          action,
          situationId: situation.id,
        });
      }
      setIsReopening(false);
    } catch (error) {
      const message = getFacturationErrorMessage(error);
      setWorkflowError(
        action !== "save" && saved
          ? `Avancement enregistré, mais l’action a échoué : ${message}`
          : message,
      );
    }
  };

  const validateSubmittedSituation = () => {
    if (!selected) return;
    setWorkflowError(null);
    situationAction.mutate({
      action: "validate",
      situationId: selected.id,
    });
  };

  const requestCorrection = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || !correctionReason.trim()) return;
    setWorkflowError(null);
    situationAction.mutate(
      {
        action: "correction",
        situationId: selected.id,
        motif: correctionReason.trim(),
      },
      {
        onSuccess: () => {
          setIsAskingCorrection(false);
          setCorrectionReason("");
        },
      },
    );
  };

  return {
    canValidate,
    canEditRole,
    canReopen,
    editable,
    actionPending,
    mutationError,
    isReopening,
    setIsReopening,
    isAskingCorrection,
    setIsAskingCorrection,
    correctionReason,
    setCorrectionReason,
    workflowError,
    runWorkflow,
    validateSubmittedSituation,
    requestCorrection,
    isConducteur: user?.role === "CONDUCTEUR",
  };
}
