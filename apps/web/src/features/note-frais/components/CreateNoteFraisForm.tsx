"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChantiers } from "@/features/chantier/hooks/useChantiers";
import {
  CreateNoteFraisSchema,
  type CreateNoteFraisFormData,
  type CreateNoteFraisFormInput,
} from "@/features/note-frais/schemas";
import { useCreateNoteFrais } from "@/features/note-frais/hooks/useNotesFrais";
import { CreateNoteFraisFields } from "@/features/note-frais/components/CreateNoteFraisFields";

function getLocalDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60_000;
  return new Date(today.getTime() - offset).toISOString().slice(0, 10);
}

export function CreateNoteFraisForm() {
  const mutation = useCreateNoteFrais();
  const { data: chantiers, isLoading, isError } = useChantiers();
  const defaultValues = {
    chantierId: "",
    categorie: "TRANSPORT",
    montant: "",
    date: getLocalDate(),
    description: "",
  } as const;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateNoteFraisFormInput, unknown, CreateNoteFraisFormData>({
    resolver: zodResolver(CreateNoteFraisSchema),
    defaultValues,
  });

  function submit(formData: CreateNoteFraisFormData) {
    mutation.mutate(formData, { onSuccess: () => reset(defaultValues) });
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <PlusCircle className="h-4 w-4 text-[#D86E3B]" />
        <h2 className="text-sm font-medium text-[#252823]">
          Déclarer une dépense
        </h2>
      </div>
      {isError && (
        <p className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          Impossible de charger les chantiers. Réessayez plus tard.
        </p>
      )}
      {(chantiers?.length ?? 0) === 0 && !isLoading && !isError && (
        <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Aucun chantier accessible pour rattacher cette note de frais.
        </p>
      )}
      {mutation.isError && (
        <p
          role="alert"
          className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          La note de frais n&apos;a pas pu être enregistrée. Vérifiez le
          chantier et réessayez.
        </p>
      )}
      <CreateNoteFraisFields
        register={register}
        errors={errors}
        chantiers={chantiers}
        isChantiersDisabled={
          isLoading || isError || (chantiers?.length ?? 0) === 0
        }
        isLoading={isLoading}
      />
      <div className="mt-4 flex justify-end">
        <Button
          type="submit"
          size="sm"
          className="min-h-10 rounded-[4px] bg-[#D86E3B] text-[#FFFEFA] hover:bg-[#252823]"
          disabled={
            mutation.isPending ||
            isLoading ||
            isError ||
            (chantiers?.length ?? 0) === 0
          }
        >
          {mutation.isPending ? "Enregistrement…" : "Envoyer la note"}
        </Button>
      </div>
    </form>
  );
}
