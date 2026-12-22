"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCorrigerPointage } from "@/features/pointage/hooks/usePointages";
import type { PointageDesktop } from "@/features/pointage/types";

const TACHE_TYPES = [
  "COFFRAGE",
  "MACONNERIE",
  "FERRAILLAGE",
  "BETON",
  "FINITION",
  "DEMOLITION",
  "TERRASSEMENT",
  "PLOMBERIE",
  "ELECTRICITE",
  "AUTRE",
] as const;

function toDatetimeLocal(iso: string): string {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

type PointageEditFormProps = {
  pointage: PointageDesktop;
  onCancel: () => void;
};

export function PointageEditForm({
  pointage,
  onCancel,
}: PointageEditFormProps) {
  const mutation = useCorrigerPointage();
  const [startTime, setStartTime] = useState(
    toDatetimeLocal(pointage.startTime),
  );
  const [endTime, setEndTime] = useState(
    pointage.endTime ? toDatetimeLocal(pointage.endTime) : "",
  );
  const [taches, setTaches] = useState<string[]>(pointage.taches);

  const toggleTache = (tache: string) => {
    setTaches((current) =>
      current.includes(tache)
        ? current.filter((item) => item !== tache)
        : [...current, tache],
    );
  };

  const save = () =>
    mutation.mutate(
      {
        id: pointage.id,
        dto: {
          startTime: startTime ? new Date(startTime).toISOString() : undefined,
          endTime: endTime ? new Date(endTime).toISOString() : undefined,
          taches,
        },
      },
      { onSuccess: onCancel },
    );

  return (
    <div className="space-y-3 rounded-md border border-[#E8C2AF] bg-[#F5EDE7] p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#252823]">
          {pointage.user.lastName.toUpperCase()} {pointage.user.firstName} —{" "}
          {pointage.chantier.name}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onCancel}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs text-[#74766E]">
          Heure de début
          <Input
            type="datetime-local"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-xs focus-visible:ring-[#D86E3B]"
            value={startTime}
            onChange={(event) => setStartTime(event.target.value)}
          />
        </label>
        <label className="space-y-1 text-xs text-[#74766E]">
          Heure de fin
          <Input
            type="datetime-local"
            className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-xs focus-visible:ring-[#D86E3B]"
            value={endTime}
            onChange={(event) => setEndTime(event.target.value)}
          />
        </label>
      </div>
      <div className="space-y-1">
        <span className="text-xs text-[#74766E]">Tâches déclarées</span>
        <div className="flex flex-wrap gap-1.5">
          {TACHE_TYPES.map((tache) => (
            <button
              key={tache}
              type="button"
              onClick={() => toggleTache(tache)}
              className={cn(
                "rounded-[4px] px-2.5 py-1.5 text-xs transition-colors",
                taches.includes(tache)
                  ? "bg-[#D86E3B] font-semibold text-[#FFFEFA]"
                  : "bg-[#EAE9E3] text-[#41443D] hover:bg-[#DEDED6]",
              )}
            >
              {tache}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button
          variant="outline"
          size="sm"
          className="h-10 rounded-[4px] px-3 text-xs"
          onClick={onCancel}
        >
          Annuler
        </Button>
        <Button
          size="sm"
          className="h-10 rounded-[4px] bg-[#D86E3B] px-3 text-xs text-[#FFFEFA] hover:bg-[#252823]"
          disabled={mutation.isPending}
          onClick={save}
        >
          <Check className="mr-1.5 h-3.5 w-3.5" />
          {mutation.isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );
}
