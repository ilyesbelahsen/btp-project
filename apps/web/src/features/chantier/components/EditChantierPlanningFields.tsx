import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { CreateChantierFieldsProps } from "@/features/chantier/components/form.types";

export function EditChantierPlanningFields({
  register,
  errors,
}: CreateChantierFieldsProps) {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="edit-zone">Zone *</Label>
        <Select
          id="edit-zone"
          {...register("zoneCategorie", { valueAsNumber: true })}
        >
          {[1, 2, 3, 4].map((zone) => (
            <option key={zone} value={zone}>
              Zone {zone}
            </option>
          ))}
        </Select>
        {errors.zoneCategorie && (
          <p className="text-xs text-destructive">
            {errors.zoneCategorie.message}
          </p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-start">Date de début *</Label>
          <Input id="edit-start" type="date" {...register("startDate")} />
          {errors.startDate && (
            <p className="text-xs text-destructive">
              {errors.startDate.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="edit-end">Date de fin prévisionnelle</Label>
          <Input id="edit-end" type="date" {...register("endDate")} />
        </div>
      </div>
    </>
  );
}
