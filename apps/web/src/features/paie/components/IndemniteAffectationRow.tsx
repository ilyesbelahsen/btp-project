"use client";

import { useState } from "react";
import type {
  IndemniteAffectation,
  UpdateIndemniteAffectationDto,
} from "@/features/paie/indemnites.types";
import { IndemniteAffectationEditRow } from "@/features/paie/components/IndemniteAffectationEditRow";
import { IndemniteAffectationReadRow } from "@/features/paie/components/IndemniteAffectationReadRow";

type IndemniteAffectationRowProps = {
  affectation: IndemniteAffectation;
  isSaving: boolean;
  onSave: (
    id: string,
    dto: UpdateIndemniteAffectationDto,
    onSuccess: () => void,
  ) => void;
  onDelete: (id: string) => void;
};

export function IndemniteAffectationRow({
  affectation,
  isSaving,
  onSave,
  onDelete,
}: IndemniteAffectationRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [quantite, setQuantite] = useState("1");
  const [note, setNote] = useState("");

  const startEditing = () => {
    setIsEditing(true);
    setDateFrom(affectation.dateFrom.slice(0, 10));
    setDateTo(affectation.dateTo.slice(0, 10));
    setQuantite(String(affectation.quantite));
    setNote(affectation.note ?? "");
  };
  const cancelEditing = () => {
    setIsEditing(false);
    setDateFrom("");
    setDateTo("");
    setQuantite("1");
    setNote("");
  };
  const save = () => {
    if (!dateFrom || !dateTo) return;
    onSave(
      affectation.id,
      {
        dateFrom,
        dateTo,
        quantite: Number(quantite) || 1,
        note: note.trim() || undefined,
      },
      cancelEditing,
    );
  };

  return isEditing ? (
    <IndemniteAffectationEditRow
      affectation={affectation}
      dateFrom={dateFrom}
      dateTo={dateTo}
      quantite={quantite}
      note={note}
      isSaving={isSaving}
      onDateFromChange={setDateFrom}
      onDateToChange={setDateTo}
      onQuantiteChange={setQuantite}
      onNoteChange={setNote}
      onSave={save}
      onCancel={cancelEditing}
    />
  ) : (
    <IndemniteAffectationReadRow
      affectation={affectation}
      onEdit={startEditing}
      onDelete={() => onDelete(affectation.id)}
    />
  );
}
