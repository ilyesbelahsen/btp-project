import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonth } from "@/features/facturation/components/situation-formatters";

export function SituationPeriodHeader({
  period,
  canGoBack,
  canGoForward,
  onPrevious,
  onNext,
}: {
  period: string;
  canGoBack: boolean;
  canGoForward: boolean;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <section className="flex flex-wrap items-end justify-between gap-4 rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5">
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
          Période sélectionnée
        </p>
        <h2 className="mt-1 text-xl font-semibold capitalize tracking-[-0.035em] text-[#252823]">
          {formatMonth(period)}
        </h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Une situation par mois, calculée à partir de l’avancement cumulé.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
          aria-label="Période précédente"
          disabled={!canGoBack}
          onClick={onPrevious}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
          aria-label="Période suivante"
          disabled={!canGoForward}
          onClick={onNext}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </section>
  );
}
