import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type PointageBatchActionsProps = {
  selectedCount: number;
  isPending: boolean;
  onClear: () => void;
  onValidate: () => void;
};

export function PointageBatchActions({
  selectedCount,
  isPending,
  onClear,
  onValidate,
}: PointageBatchActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DEDED6] bg-[#ECEBE5] px-4 py-3">
      <span className="text-sm font-semibold text-[#252823]">
        {selectedCount} pointage{selectedCount > 1 ? "s" : ""} sélectionné
        {selectedCount > 1 ? "s" : ""}
      </span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-xs text-[#41443D]"
          onClick={onClear}
        >
          Désélectionner
        </Button>
        <Button
          size="sm"
          className="h-10 gap-1.5 rounded-[4px] bg-[#D86E3B] text-xs text-[#FFFEFA] hover:bg-[#252823]"
          disabled={isPending}
          onClick={onValidate}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {isPending ? "Validation…" : `Valider (${selectedCount})`}
        </Button>
      </div>
    </div>
  );
}
