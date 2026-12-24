"use client";

import type { UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateFournisseurFormInput } from "@/features/fournisseur/schemas";
import { formControlClassName } from "@/lib/form-styles";

export function FournisseurContactField({
  label,
  name,
  register,
  error,
  type = "text",
  autoComplete,
  required = false,
  embedded = false,
}: {
  label: string;
  name: keyof CreateFournisseurFormInput;
  register: UseFormRegister<CreateFournisseurFormInput>;
  error?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  embedded?: boolean;
}) {
  const id = `fournisseur-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-sm font-bold text-[#D86E3B]">
            *
          </span>
        )}
      </Label>
      <Input
        id={id}
        type={type}
        required={required}
        autoComplete={autoComplete}
        className={embedded ? formControlClassName : undefined}
        {...register(name)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
