import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IndemniteAffectation } from "@/features/paie/indemnites.types";
import { indemniteControlClassName } from "@/features/paie/components/indemnites.styles";

type IndemniteAffectationEditRowProps = {
  affectation: IndemniteAffectation;
  dateFrom: string;
  dateTo: string;
  quantite: string;
  note: string;
  isSaving: boolean;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onQuantiteChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
};

export function IndemniteAffectationEditRow({
  affectation,
  dateFrom,
  dateTo,
  quantite,
  note,
  isSaving,
  onDateFromChange,
  onDateToChange,
  onQuantiteChange,
  onNoteChange,
  onSave,
  onCancel,
}: IndemniteAffectationEditRowProps) {
  return (
    <tr className="border-t border-[#DEDED6]">
      <td className="p-3 font-medium text-[#252823]">
        {affectation.user.lastName} {affectation.user.firstName}
      </td>
      <td className="p-3 text-[#41443D]">{affectation.indemnite.libelle}</td>
      <td className="p-3">
        <div className="flex gap-1">
          <Input
            className={indemniteControlClassName}
            type="date"
            value={dateFrom}
            onChange={(event) => onDateFromChange(event.target.value)}
          />
          <Input
            className={indemniteControlClassName}
            type="date"
            value={dateTo}
            onChange={(event) => onDateToChange(event.target.value)}
          />
        </div>
      </td>
      <td className="p-3">
        <Input
          className={`w-20 ${indemniteControlClassName}`}
          type="number"
          min="1"
          step="1"
          value={quantite}
          onChange={(event) => onQuantiteChange(event.target.value)}
        />
      </td>
      <td className="p-3">
        <Input
          className={indemniteControlClassName}
          value={note}
          onChange={(event) => onNoteChange(event.target.value)}
          placeholder="Note"
        />
      </td>
      <td className="p-3 text-right">
        <div className="flex justify-end gap-1">
          <Button
            size="icon"
            className="rounded-[4px]"
            title="Enregistrer la modification"
            onClick={onSave}
            disabled={isSaving}
          >
            <Check className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
            title="Annuler la modification"
            onClick={onCancel}
          >
            <X className="size-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
