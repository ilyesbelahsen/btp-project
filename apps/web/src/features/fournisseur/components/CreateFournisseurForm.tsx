"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useCreateFournisseur } from "@/features/fournisseur/hooks/useFournisseurs";
import {
  CreateFournisseurSchema,
  type CreateFournisseurFormData,
  type CreateFournisseurFormInput,
} from "@/features/fournisseur/schemas";

export function CreateFournisseurForm() {
  const mutation = useCreateFournisseur();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateFournisseurFormInput, unknown, CreateFournisseurFormData>({
    resolver: zodResolver(CreateFournisseurSchema),
    defaultValues: { name: "", type: "MATERIAUX" },
  });

  async function submit(values: CreateFournisseurFormData) {
    await mutation.mutateAsync(values);
    reset({ name: "", type: values.type });
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-sm font-semibold text-stone-900">
        Ajouter un fournisseur
      </h2>
      <p className="mt-1 text-xs text-stone-500">
        Il sera disponible dans la saisie des dépenses de son type.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="flex flex-col gap-1">
          <Label htmlFor="fournisseur-name">Nom du contact *</Label>
          <Input
            id="fournisseur-name"
            autoComplete="organization"
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="fournisseur-type">Type *</Label>
          <Select id="fournisseur-type" {...register("type")}>
            <option value="MATERIAUX">Fournisseur de matériaux</option>
            <option value="SOUS_TRAITANCE">Sous-traitant</option>
          </Select>
        </div>
        <Button type="submit" disabled={mutation.isPending}>
          <Plus className="size-4" />
          {mutation.isPending ? "Ajout…" : "Ajouter"}
        </Button>
      </div>
      {mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          Impossible d&apos;ajouter ce fournisseur. Réessayez.
        </p>
      )}
    </form>
  );
}
