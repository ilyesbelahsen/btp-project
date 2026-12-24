import { formatDate } from "@/features/depense/components/formatters";
import {
  NOTE_FRAIS_STATUT_LABELS,
  type NoteFrais,
} from "@/features/note-frais/types";

export function NoteFraisRowHistory({
  noteFrais,
}: {
  noteFrais: NoteFrais;
}) {
  if (noteFrais.historique.length <= 1) return null;

  return (
    <details className="mt-3 border-t border-[#DEDED6] pt-3">
      <summary className="cursor-pointer text-xs font-medium text-[#41443D]">
        Historique des décisions
      </summary>
      <ul className="mt-2 space-y-1.5">
        {noteFrais.historique.map((entry) => (
          <li key={entry.id} className="text-xs text-[#74766E]">
            {NOTE_FRAIS_STATUT_LABELS[entry.statut]} — {entry.auteur.firstName}{" "}
            {entry.auteur.lastName}, {formatDate(entry.createdAt)}
            {entry.motif ? ` — ${entry.motif}` : ""}
          </li>
        ))}
      </ul>
    </details>
  );
}
