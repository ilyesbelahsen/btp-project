import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ChantierCardSkeleton() {
  return (
    <div className="h-[276px] animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <div className="space-y-3 p-5">
        <div className="flex justify-between gap-3">
          <div className="h-4 w-36 rounded bg-[#EAE9E3]" />
          <div className="h-5 w-16 rounded-sm bg-[#EAE9E3]" />
        </div>
        <div className="h-3 w-48 rounded bg-[#EAE9E3]" />
        <div className="h-3 w-56 rounded bg-[#EAE9E3]" />
      </div>
      <div className="mt-8 h-12 border-y border-[#DEDED6] bg-[#ECEBE5]" />
      <div className="mt-12 h-10 bg-[#EAE9E3]" />
    </div>
  );
}

export function ChantierListEmptyState({
  canManage,
  createDisabled,
  onCreate,
}: {
  canManage: boolean;
  createDisabled: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-16 text-center">
      <div className="mb-4 rounded-md bg-[#F5EDE7] p-3 text-[#D86E3B]">
        <Building2 className="size-7" />
      </div>
      <p className="text-sm font-medium text-[#252823]">
        Aucun chantier pour le moment
      </p>
      {canManage && (
        <Button
          size="sm"
          disabled={createDisabled}
          title={createDisabled ? "Limite de chantiers du forfait atteinte" : undefined}
          className="mt-4"
          onClick={onCreate}
        >
          <Plus className="size-4" />
          Créer le premier chantier
        </Button>
      )}
    </div>
  );
}

export function ChantierListNoResults({ onReset }: { onReset: () => void }) {
  return (
    <div className="col-span-full rounded-lg border border-dashed border-[#DEDED6] bg-[#FFFEFA] px-4 py-12 text-center">
      <p className="text-sm font-medium text-[#252823]">
        Aucun chantier ne correspond à vos filtres.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-4"
        onClick={onReset}
      >
        Effacer les filtres
      </Button>
    </div>
  );
}
