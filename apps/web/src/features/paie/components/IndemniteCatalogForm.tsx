"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateIndemnite } from "@/features/paie/indemnites.hooks";
import { indemniteControlClassName } from "@/features/paie/components/indemnites.styles";

export function IndemniteCatalogForm() {
  const [libelle, setLibelle] = useState("");
  const [montant, setMontant] = useState("");
  const [regle, setRegle] = useState("");
  const createIndemnite = useCreateIndemnite();

  const addIndemnite = () => {
    const parsedMontant = montant.trim() ? Number(montant) : undefined;
    if (!libelle.trim() || (parsedMontant === undefined && !regle.trim()))
      return;
    createIndemnite.mutate(
      {
        libelle: libelle.trim(),
        ...(parsedMontant === undefined ? {} : { montant: parsedMontant }),
        ...(regle.trim() ? { regle: regle.trim() } : {}),
      },
      {
        onSuccess: () => {
          setLibelle("");
          setMontant("");
          setRegle("");
        },
      },
    );
  };

  return (
    <div className="grid gap-3 md:grid-cols-[1.2fr_0.7fr_1.5fr_auto] md:items-end">
      <label className="text-xs font-medium text-[#41443D]">
        Libellé
        <Input
          className={indemniteControlClassName}
          value={libelle}
          onChange={(event) => setLibelle(event.target.value)}
          placeholder="Panier repas"
        />
      </label>
      <label className="text-xs font-medium text-[#41443D]">
        Montant
        <Input
          className={indemniteControlClassName}
          type="number"
          min="0"
          step="0.01"
          value={montant}
          onChange={(event) => setMontant(event.target.value)}
          placeholder="12,50"
        />
      </label>
      <label className="text-xs font-medium text-[#41443D]">
        Règle de calcul
        <Input
          className={indemniteControlClassName}
          value={regle}
          onChange={(event) => setRegle(event.target.value)}
          placeholder="Selon convention collective"
        />
      </label>
      <Button
        className="h-11 rounded-[4px] bg-[#D86E3B] font-semibold text-[#FFFEFA] hover:bg-[#252823]"
        onClick={addIndemnite}
        disabled={createIndemnite.isPending}
      >
        Ajouter
      </Button>
    </div>
  );
}
