"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateFournisseurTypeField } from "@/features/fournisseur/components/CreateFournisseurTypeField";
import { CreateMateriauxFields } from "@/features/fournisseur/components/CreateMateriauxFields";
import { CreateSousTraitanceFields } from "@/features/fournisseur/components/CreateSousTraitanceFields";
import { useCreateFournisseurForm } from "@/features/fournisseur/hooks/useCreateFournisseurForm";

export function CreateFournisseurForm({
  onCreated,
  embedded = false,
}: {
  onCreated?: () => void;
  embedded?: boolean;
}) {
  const form = useCreateFournisseurForm(onCreated);

  return (
    <form
      onSubmit={form.handleSubmit}
      className={
        embedded
          ? "space-y-4"
          : "rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
      }
    >
      {!embedded && (
        <>
          <h2 className="text-sm font-semibold text-stone-900">
            Ajouter un contact
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Renseignez les coordonnées du fournisseur ou du sous-traitant.
          </p>
        </>
      )}
      <div
        className={
          embedded
            ? "grid gap-4 sm:grid-cols-2"
            : "mt-4 grid gap-4 sm:grid-cols-2"
        }
      >
        <CreateFournisseurTypeField
          register={form.register}
          embedded={embedded}
        />
        {form.type === "MATERIAUX" ? (
          <CreateMateriauxFields
            register={form.register}
            errors={form.errors}
            embedded={embedded}
          />
        ) : (
          <CreateSousTraitanceFields
            register={form.register}
            errors={form.errors}
            embedded={embedded}
          />
        )}
        <Button
          type="submit"
          disabled={form.mutation.isPending}
          className={`h-11 rounded-[4px] sm:col-span-2 sm:justify-self-start ${
            embedded
              ? "bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823] focus-visible:ring-[#D86E3B]"
              : ""
          }`}
        >
          <Plus className="size-4" />
          {form.mutation.isPending ? "Ajout…" : "Ajouter le contact"}
        </Button>
      </div>
      {form.mutation.isError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          Impossible d&apos;ajouter ce fournisseur. Réessayez.
        </p>
      )}
    </form>
  );
}
