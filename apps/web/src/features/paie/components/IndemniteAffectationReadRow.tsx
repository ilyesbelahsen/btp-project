import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { IndemniteAffectation } from "@/features/paie/indemnites.types";

export function IndemniteAffectationReadRow({
  affectation,
  onEdit,
  onDelete,
}: {
  affectation: IndemniteAffectation;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <tr className="border-t border-[#DEDED6] transition-colors duration-150 hover:bg-[#F6F5F1]">
      <td className="p-3 font-medium text-[#252823]">
        {affectation.user.lastName} {affectation.user.firstName}
      </td>
      <td className="p-3 text-[#41443D]">{affectation.indemnite.libelle}</td>
      <td className="p-3 text-[#41443D]">
        {new Date(affectation.dateFrom).toLocaleDateString("fr-FR")} -{" "}
        {new Date(affectation.dateTo).toLocaleDateString("fr-FR")}
      </td>
      <td className="p-3 text-right tabular-nums text-[#252823]">
        {affectation.quantite}
      </td>
      <td className="p-3 text-xs text-[#74766E]">
        {affectation.createdBy.lastName}
        {affectation.note ? ` · ${affectation.note}` : ""}
      </td>
      <td className="p-3 text-right">
        <div className="flex justify-end gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
            title="Modifier l'affectation"
            onClick={onEdit}
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="rounded-[4px] text-red-700 hover:bg-red-50 hover:text-red-800"
            title="Retirer l'affectation"
            onClick={onDelete}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
