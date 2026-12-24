import { ChevronDown } from "lucide-react";
import type { Indemnite } from "@/features/paie/indemnites.types";
import { IndemniteCatalogForm } from "@/features/paie/components/IndemniteCatalogForm";
import { IndemniteCatalogRow } from "@/features/paie/components/IndemniteCatalogRow";

export function IndemniteCatalogSection({
  indemnites,
  isLoading,
}: {
  indemnites: Indemnite[] | undefined;
  isLoading: boolean;
}) {
  return (
    <details className="group rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg p-4 text-sm font-semibold text-[#252823] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D86E3B]">
        Catalogue des indemnités
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-[#74766E] transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="space-y-5 px-4 pb-4">
        <IndemniteCatalogForm />
        <div className="divide-y divide-[#DEDED6] rounded-md border border-[#DEDED6]">
          {isLoading && (
            <p className="p-4 text-sm text-[#74766E]">Chargement…</p>
          )}
          {indemnites?.map((indemnite) => (
            <IndemniteCatalogRow key={indemnite.id} indemnite={indemnite} />
          ))}
        </div>
      </div>
    </details>
  );
}
