"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useDeleteChantier,
  useTerminerChantier,
} from "@/features/chantier/hooks/useChantiers";
import { getApiErrorMessage } from "@/lib/api-error";

export function ChantierCardActions({ chantierId }: { chantierId: string }) {
  const [confirmation, setConfirmation] = useState<
    "terminer" | "supprimer" | null
  >(null);
  const terminer = useTerminerChantier();
  const supprimer = useDeleteChantier();

  return (
    <div className="border-t border-[#DEDED6]">
      {confirmation === null && (
        <div className="flex items-center justify-end gap-1 border-t border-[#DEDED6] px-3 py-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-9 gap-1.5 rounded-[4px] px-2 text-xs text-[#41443D] hover:bg-[#EAE9E3]"
          >
            <Link href={`/dashboard/chantiers/${chantierId}/modifier`}>
              <Pencil className="size-3.5" />
              Modifier
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-9 gap-1.5 rounded-[4px] px-2 text-xs text-amber-800 hover:bg-amber-50"
            onClick={() => setConfirmation("terminer")}
          >
            <CheckCircle className="size-3.5" />
            Terminer
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-9 rounded-[4px] hover:bg-[#EAE9E3] hover:text-destructive"
            onClick={() => setConfirmation("supprimer")}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      )}
      {confirmation && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t border-[#DEDED6] px-3 py-2.5 ${
            confirmation === "terminer" ? "bg-amber-50" : "bg-destructive/5"
          }`}
        >
          <p
            className={`text-xs ${
              confirmation === "terminer"
                ? "text-amber-700"
                : "text-destructive"
            }`}
          >
            {confirmation === "terminer"
              ? "Clôturer définitivement ce chantier ?"
              : "Supprimer ce chantier et toutes ses données ?"}
          </p>
          {terminer.isError && confirmation === "terminer" && (
            <p className="w-full text-xs text-destructive">
              {getApiErrorMessage(
                terminer.error,
                "Impossible de clôturer le chantier. Vérifiez l’avancement des tâches.",
                " ",
              )}
            </p>
          )}
          <div className="flex gap-1">
            <Button
              variant={confirmation === "supprimer" ? "destructive" : "default"}
              size="sm"
              disabled={terminer.isPending || supprimer.isPending}
              onClick={() => {
                if (confirmation === "terminer") {
                  terminer.mutate(chantierId, {
                    onSuccess: () => setConfirmation(null),
                  });
                  return;
                }
                supprimer.mutate(chantierId, {
                  onSettled: () => setConfirmation(null),
                });
              }}
            >
              {confirmation === "terminer" ? "Confirmer" : "Supprimer"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmation(null)}
            >
              Annuler
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
