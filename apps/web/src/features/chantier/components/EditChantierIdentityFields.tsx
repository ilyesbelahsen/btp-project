import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";

export function EditChantierIdentityFields({
  register,
  errors,
}: CreateChantierFieldsProps) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-name">Nom du chantier *</Label>
          <Input id="edit-name" {...register("name")} />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="edit-client">Client *</Label>
          <Input id="edit-client" {...register("client")} />
          {errors.client && (
            <p className="text-xs text-destructive">
              {errors.client.message}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="edit-address">Adresse *</Label>
        <Input id="edit-address" {...register("address")} />
        {errors.address && (
          <p className="text-xs text-destructive">{errors.address.message}</p>
        )}
      </div>
    </>
  );
}
