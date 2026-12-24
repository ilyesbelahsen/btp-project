import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";
import { formControlClassName } from "@/lib/form-styles";

export function CreateChantierPlanningFields({
  register,
  errors,
}: CreateChantierFieldsProps) {
  return (
    <section className="space-y-4">
      <div className="border-b border-[#DEDED6] pb-2">
        <h2 className="text-sm font-semibold text-[#252823]">Planification</h2>
        <p className="mt-1 text-xs text-[#74766E]">
          Zone et calendrier prévisionnel.
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="zoneCategorie">Catégorie de zone *</Label>
        <Select
          id="zoneCategorie"
          className={formControlClassName}
          aria-invalid={!!errors.zoneCategorie}
          {...register("zoneCategorie", { valueAsNumber: true })}
        >
          <option value={1}>Zone 1</option>
          <option value={2}>Zone 2</option>
          <option value={3}>Zone 3</option>
          <option value={4}>Zone 4</option>
        </Select>
        {errors.zoneCategorie && (
          <p className="text-xs text-destructive">
            {errors.zoneCategorie.message}
          </p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="startDate">Date de début *</Label>
          <Input
            id="startDate"
            className={formControlClassName}
            type="date"
            aria-invalid={!!errors.startDate}
            {...register("startDate")}
          />
          {errors.startDate && (
            <p className="text-xs text-destructive">
              {errors.startDate.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="endDate">Date de fin prévisionnelle</Label>
          <Input
            id="endDate"
            className={formControlClassName}
            type="date"
            aria-invalid={!!errors.endDate}
            {...register("endDate")}
          />
          {errors.endDate && (
            <p className="text-xs text-destructive">
              {errors.endDate.message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
