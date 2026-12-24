"use client";

import type { FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ReturnGuaranteeCreateForm({
  dateEnvoi,
  isPending,
  onDateChange,
  onSubmit,
}: {
  dateEnvoi: string;
  isPending: boolean;
  onDateChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-4 flex flex-wrap items-end gap-2 border-t border-[#DEDED6] pt-3"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-[#41443D]">
        Date d’envoi au client *
        <Input
          type="date"
          value={dateEnvoi}
          onChange={(event) => onDateChange(event.target.value)}
          required
          className="rounded-[4px] border-[#DEDED6] bg-[#FFFEFA]"
        />
      </label>
      <Button
        type="submit"
        size="sm"
        className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
        disabled={isPending || !dateEnvoi}
      >
        <Send aria-hidden="true" />
        Émettre et marquer envoyée
      </Button>
      <p className="w-full text-xs text-[#74766E]">
        La facture sera créée et enregistrée comme envoyée au client.
      </p>
    </form>
  );
}
