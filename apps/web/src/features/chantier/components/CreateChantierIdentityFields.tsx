import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";
import { formControlClassName } from "@/lib/form-styles";

export function CreateChantierIdentityFields({
  register,
  errors,
}: CreateChantierFieldsProps) {
  return (
    <section className="space-y-4">
      <div className="border-b border-[#DEDED6] pb-2">
        <h2 className="text-sm font-semibold text-[#252823]">
          Identification du chantier
        </h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Les informations principales du projet.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nom du chantier *</Label>
          <Input
            id="name"
            className={formControlClassName}
            placeholder="Résidence Les Cèdres"
            aria-invalid={!!errors.name}
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="client">Client *</Label>
          <Input
            id="client"
            className={formControlClassName}
            placeholder="Nom du client"
            aria-invalid={!!errors.client}
            {...register("client")}
          />
          {errors.client && (
            <p className="text-xs text-destructive">{errors.client.message}</p>
          )}
        </div>
      </div>
    </section>
  );
}
