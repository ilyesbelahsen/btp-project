"use client";

import type {
  FieldErrors,
  UseFormRegister,
} from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateDepenseFormInput } from "@/features/depense/schemas";

export function CreateDepenseDetailsFields({
  register,
  errors,
}: {
  register: UseFormRegister<CreateDepenseFormInput>;
  errors: FieldErrors<CreateDepenseFormInput>;
}) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <Label htmlFor="depense-montant" className="text-xs text-[#41443D]">
          Montant HT (€) *
        </Label>
        <Input
          id="depense-montant"
          className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
          type="number"
          step="0.01"
          min="0.01"
          {...register("montant")}
        />
        {errors.montant && (
          <p className="text-xs text-destructive">{errors.montant.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="depense-date" className="text-xs text-[#41443D]">
          Date *
        </Label>
        <Input
          id="depense-date"
          type="date"
          className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
          {...register("date")}
        />
        {errors.date && (
          <p className="text-xs text-destructive">{errors.date.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-1 sm:col-span-2">
        <Label
          htmlFor="depense-description"
          className="text-xs text-[#41443D]"
        >
          Description (optionnel)
        </Label>
        <Input
          id="depense-description"
          className="h-10 rounded-[4px] border-[#DEDED6] bg-[#FFFEFA] text-[#252823] focus-visible:ring-[#D86E3B]"
          {...register("description")}
        />
      </div>
    </>
  );
}
