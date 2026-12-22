import { ArrowLeft, UserRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { OuvrierDetail } from "@/features/ouvriers/types";

type OuvrierDetailHeaderProps = {
  ouvrier: OuvrierDetail;
  showBackLink?: boolean;
  inDialog?: boolean;
};

export function OuvrierDetailHeader({
  ouvrier,
  showBackLink = true,
  inDialog = false,
}: OuvrierDetailHeaderProps) {
  return (
    <div
      data-context={inDialog ? "dialog" : "page"}
      className="flex flex-wrap items-center gap-4"
    >
      {showBackLink && (
        <Link href="/dashboard/ouvriers">
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] shadow-none hover:bg-[#EAE9E3] hover:text-[#252823]"
            aria-label="Retour à la liste des ouvriers"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
      )}
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#F5EDE7] text-[#D86E3B]"
        >
          <UserRound className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p
            className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]"
          >
            Fiche ouvrier
          </p>
          <h1
            className="truncate text-[clamp(1.75rem,2.4vw,2.25rem)] font-medium leading-[1.12] tracking-[-0.045em] text-[#252823]"
          >
            {ouvrier.lastName.toUpperCase()} {ouvrier.firstName}
          </h1>
          <p
            className="truncate text-sm text-[#74766E]"
          >
            {ouvrier.email}
          </p>
        </div>
      </div>
    </div>
  );
}
