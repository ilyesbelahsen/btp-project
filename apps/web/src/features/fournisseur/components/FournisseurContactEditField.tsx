import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateFournisseurFormInput } from "@/features/fournisseur/schemas";
import type { UseFormRegister } from "react-hook-form";
import { formControlClassName } from "@/lib/form-styles";

export function FournisseurContactEditField({
  label,
  name,
  register,
  error,
  type = "text",
  inDialog,
}: {
  label: string;
  name: keyof CreateFournisseurFormInput;
  register: UseFormRegister<CreateFournisseurFormInput>;
  error?: string;
  type?: string;
  inDialog: boolean;
}) {
  const id = `contact-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        className={inDialog ? formControlClassName : undefined}
        {...register(name)}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
