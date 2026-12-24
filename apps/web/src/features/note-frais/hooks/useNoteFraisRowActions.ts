"use client";

import { useState, type FormEvent } from "react";
import {
  useControleNoteFrais,
  useRembourserNoteFrais,
} from "@/features/note-frais/hooks/useNotesFrais";

function localDate(): string {
  const today = new Date();
  return new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

export function useNoteFraisRowActions(noteFraisId: string) {
  const [showRejection, setShowRejection] = useState(false);
  const [motifRejet, setMotifRejet] = useState("");
  const [dateRemboursement, setDateRemboursement] = useState(localDate);
  const control = useControleNoteFrais();
  const reimbursement = useRembourserNoteFrais();

  function accept(): void {
    control.mutate({ id: noteFraisId, dto: { statut: "ACCEPTEE" } });
  }

  function reject(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const reason = motifRejet.trim();
    if (reason.length < 3) return;
    control.mutate(
      { id: noteFraisId, dto: { statut: "REJETEE", motifRejet: reason } },
      { onSuccess: () => setShowRejection(false) },
    );
  }

  function markReimbursed(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!dateRemboursement) return;
    reimbursement.mutate({ id: noteFraisId, dateRemboursement });
  }

  return {
    accept,
    control,
    dateRemboursement,
    markReimbursed,
    motifRejet,
    reject,
    reimbursement,
    setDateRemboursement,
    setMotifRejet,
    setShowRejection,
    showRejection,
  };
}
