"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Ouvrier } from "@/features/ouvriers/types";
import type { Indemnite } from "@/features/paie/indemnites.types";
import { useCreateIndemniteAffectation } from "@/features/paie/indemnites.hooks";
import {
  indemniteControlClassName,
  today,
} from "@/features/paie/components/indemnites.styles";

export function IndemniteAffectationForm({
  indemnites,
  ouvriers,
}: {
  indemnites: Indemnite[] | undefined;
  ouvriers: Ouvrier[] | undefined;
}) {
  const [userId, setUserId] = useState("");
  const [indemniteId, setIndemniteId] = useState("");
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);
  const [quantite, setQuantite] = useState("1");
  const [note, setNote] = useState("");
  const createAffectation = useCreateIndemniteAffectation();

  const addAffectation = () => {
    if (!userId || !indemniteId || !dateFrom || !dateTo) return;
    createAffectation.mutate({
      userId,
      indemniteId,
      dateFrom,
      dateTo,
      quantite: Number(quantite) || 1,
      note: note.trim() || undefined,
    });
  };

  return (
    <details className="group rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg p-4 text-sm font-semibold text-[#252823] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D86E3B]">
        Affecter une indemnité
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-[#74766E] transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="px-4 pb-4">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-medium text-[#41443D]">
            Ouvrier
            <select
              className={`mt-1 w-full px-3 text-sm ${indemniteControlClassName}`}
              value={userId}
              onChange={(event) => setUserId(event.target.value)}
            >
              <option value="">Sélectionner</option>
              {ouvriers?.map((ouvrier) => (
                <option key={ouvrier.id} value={ouvrier.id}>
                  {ouvrier.lastName} {ouvrier.firstName}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-medium text-[#41443D]">
            Indemnité
            <select
              className={`mt-1 w-full px-3 text-sm ${indemniteControlClassName}`}
              value={indemniteId}
              onChange={(event) => setIndemniteId(event.target.value)}
            >
              <option value="">Sélectionner</option>
              {indemnites
                ?.filter((indemnite) => indemnite.actif)
                .map((indemnite) => (
                  <option key={indemnite.id} value={indemnite.id}>
                    {indemnite.libelle}
                  </option>
                ))}
            </select>
          </label>
          <DateField label="Du" value={dateFrom} onChange={setDateFrom} />
          <DateField label="Au" value={dateTo} onChange={setDateTo} />
          <label className="text-xs font-medium text-[#41443D]">
            Quantité
            <Input
              className={indemniteControlClassName}
              type="number"
              min="1"
              step="1"
              value={quantite}
              onChange={(event) => setQuantite(event.target.value)}
            />
          </label>
          <label className="text-xs font-medium text-[#41443D] lg:col-span-2">
            Note
            <Input
              className={indemniteControlClassName}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Motif ou précision"
            />
          </label>
          <div className="flex items-end">
            <Button
              className="h-11 rounded-[4px] bg-[#D86E3B] font-semibold text-[#FFFEFA] hover:bg-[#252823]"
              onClick={addAffectation}
              disabled={createAffectation.isPending}
            >
              Affecter
            </Button>
          </div>
        </div>
      </div>
    </details>
  );
}

function DateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-xs font-medium text-[#41443D]">
      {label}
      <Input
        className={indemniteControlClassName}
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
