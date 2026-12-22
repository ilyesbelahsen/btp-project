import { ChevronRight, Phone, UserRound } from "lucide-react";
import type { Ouvrier } from "@/features/ouvriers/types";

export function OuvrierRow({
  ouvrier,
  onClick,
}: {
  ouvrier: Ouvrier;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] px-4 py-3.5 text-left transition-colors duration-150 hover:bg-[#EAE9E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D86E3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F1]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F5EDE7] text-[#D86E3B]">
          <UserRound className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#252823]">
            {ouvrier.lastName.toUpperCase()} {ouvrier.firstName}
          </p>
          {ouvrier.phone ? (
            <div className="flex items-center gap-1 text-xs text-[#74766E]">
              <Phone className="h-3 w-3 shrink-0" />
              <span>{ouvrier.phone}</span>
            </div>
          ) : (
            <p className="text-xs text-[#74766E]">Téléphone non renseigné</p>
          )}
        </div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-[#74766E]" />
    </button>
  );
}
