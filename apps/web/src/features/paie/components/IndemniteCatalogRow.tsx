"use client";

import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Indemnite } from "@/features/paie/indemnites.types";
import { useUpdateIndemnite } from "@/features/paie/indemnites.hooks";
import { indemniteControlClassName } from "@/features/paie/components/indemnites.styles";

export function IndemniteCatalogRow({
  indemnite,
}: {
  indemnite: Indemnite;
}) {
  const updateIndemnite = useUpdateIndemnite();
  const [isEditing, setIsEditing] = useState(false);
  const [libelle, setLibelle] = useState("");
  const [montant, setMontant] = useState("");
  const [regle, setRegle] = useState("");

  const startEditing = () => {
    setLibelle(indemnite.libelle);
    setMontant(indemnite.montant === null ? "" : String(indemnite.montant));
    setRegle(indemnite.regle ?? "");
    setIsEditing(true);
  };
  const cancelEditing = () => {
    setIsEditing(false);
    setLibelle("");
    setMontant("");
    setRegle("");
  };

  const save = () => {
    const parsedMontant = montant.trim() ? Number(montant) : undefined;
    if (!libelle.trim() || (parsedMontant === undefined && !regle.trim()))
      return;
    updateIndemnite.mutate(
      {
        id: indemnite.id,
        dto: {
          libelle: libelle.trim(),
          ...(parsedMontant === undefined
            ? { montant: undefined }
            : { montant: parsedMontant }),
          regle: regle.trim() || undefined,
        },
      },
      { onSuccess: cancelEditing },
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3">
      {isEditing ? (
        <div className="grid w-full gap-2 md:grid-cols-[1.2fr_0.7fr_1.5fr_auto] md:items-end">
          <Input
            className={indemniteControlClassName}
            value={libelle}
            onChange={(event) => setLibelle(event.target.value)}
            aria-label="Libellé de l'indemnité"
          />
          <Input
            className={indemniteControlClassName}
            type="number"
            min="0"
            step="0.01"
            value={montant}
            onChange={(event) => setMontant(event.target.value)}
            aria-label="Montant de l'indemnité"
          />
          <Input
            className={indemniteControlClassName}
            value={regle}
            onChange={(event) => setRegle(event.target.value)}
            aria-label="Règle de calcul"
          />
          <div className="flex gap-1">
            <Button
              size="icon"
              className="rounded-[4px]"
              title="Enregistrer la modification"
              onClick={save}
              disabled={updateIndemnite.isPending}
            >
              <Check className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
              title="Annuler la modification"
              onClick={cancelEditing}
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div>
            <p className="font-medium text-[#252823]">{indemnite.libelle}</p>
            <p className="text-xs text-[#74766E]">
              {indemnite.montant !== null
                ? `${indemnite.montant.toFixed(2)} €`
                : indemnite.regle}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="rounded-[4px] text-[#74766E] hover:bg-[#EAE9E3] hover:text-[#252823]"
              title="Modifier l'indemnité"
              onClick={startEditing}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#41443D] hover:bg-[#EAE9E3]"
              disabled={updateIndemnite.isPending}
              onClick={() =>
                updateIndemnite.mutate({
                  id: indemnite.id,
                  dto: { actif: !indemnite.actif },
                })
              }
            >
              {indemnite.actif ? "Désactiver" : "Réactiver"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
