import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAssignOuvrier } from "@/features/chantier/hooks/useChantiers";
import type { Ouvrier } from "@/features/ouvriers/types";

export function OuvrierDisponibleRow({
  ouvrier,
  chantierId,
}: {
  ouvrier: Ouvrier;
  chantierId: string;
}) {
  const mutation = useAssignOuvrier(chantierId);
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-dashed border-[#DEDED6] bg-[#F6F5F1] p-3">
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-[#252823]">
          {ouvrier.firstName} {ouvrier.lastName}
        </span>
        <span className="text-xs text-[#74766E]">{ouvrier.email}</span>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="h-9 gap-1.5 rounded-[4px] border-[#D86E3B] bg-[#FFFEFA] text-xs text-[#D86E3B] hover:bg-[#F5EDE7] hover:text-[#252823]"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate(ouvrier.id)}
      >
        <UserPlus className="h-3.5 w-3.5" />
        Affecter
      </Button>
    </div>
  );
}
