import type {
  IndemniteAffectation,
  UpdateIndemniteAffectationDto,
} from "@/features/paie/indemnites.types";
import {
  useDeleteIndemniteAffectation,
  useUpdateIndemniteAffectation,
} from "@/features/paie/indemnites.hooks";
import { IndemniteAffectationRow } from "@/features/paie/components/IndemniteAffectationRow";

export function IndemniteAffectationsTable({
  affectations,
  isLoading,
}: {
  affectations: IndemniteAffectation[] | undefined;
  isLoading: boolean;
}) {
  const deleteAffectation = useDeleteIndemniteAffectation();
  const updateAffectation = useUpdateIndemniteAffectation();
  const saveAffectation = (
    id: string,
    dto: UpdateIndemniteAffectationDto,
    onSuccess: () => void,
  ) => updateAffectation.mutate({ id, dto }, { onSuccess });

  return (
    <section className="overflow-x-auto rounded-lg border border-[#DEDED6] bg-[#FFFEFA]">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-[#ECEBE5] text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#41443D]">
          <tr>
            <th className="p-3">Ouvrier</th>
            <th className="p-3">Indemnité</th>
            <th className="p-3">Période</th>
            <th className="p-3">Quantité</th>
            <th className="p-3">Traçabilité</th>
            <th className="p-3" />
          </tr>
        </thead>
        <tbody>
          {isLoading && (
            <tr>
              <td colSpan={6} className="p-4 text-center text-sm text-[#74766E]">
                Chargement…
              </td>
            </tr>
          )}
          {affectations?.map((affectation) => (
            <IndemniteAffectationRow
              key={affectation.id}
              affectation={affectation}
              isSaving={updateAffectation.isPending}
              onSave={saveAffectation}
              onDelete={(id) => deleteAffectation.mutate(id)}
            />
          ))}
        </tbody>
      </table>
    </section>
  );
}
