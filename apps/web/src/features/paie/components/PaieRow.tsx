import type { PaiePreviewRow } from "@/features/paie/types";
import type { PaiePreviewIndemnite } from "@/features/paie/types";
import { formatDurationMinutes, formatMoney } from "@/lib/precision";

export function PaieRow({
  row,
  zones,
  indemnites,
}: {
  row: PaiePreviewRow;
  zones: number[];
  indemnites: PaiePreviewIndemnite[];
}) {
  return (
    <tr className="border-t border-[#DEDED6] transition-colors duration-150 hover:bg-[#F6F5F1]">
      <th
        scope="row"
        className="whitespace-nowrap px-4 py-3 text-left font-semibold text-[#252823]"
      >
        {row.lastName.toLocaleUpperCase("fr")} {row.firstName}
      </th>
      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#41443D]">
        {formatDurationMinutes(Math.round(row.totalHeuresTravaillees * 60))}
      </td>
      {zones.map((zone) => {
        const zoneHours = row.details
          .filter((detail) => detail.zoneCategorie === zone)
          .reduce((total, detail) => total + detail.heuresMajorees, 0);

        return (
          <td
            key={zone}
            className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-[#252823]"
          >
            {formatDurationMinutes(Math.round(zoneHours * 60))}
          </td>
        );
      })}
      {indemnites.map((column) => {
        const assigned = row.indemnites.filter(
          (indemnite) => indemnite.id === column.id,
        );
        const quantity = assigned.reduce(
          (total, indemnite) => total + indemnite.quantite,
          0,
        );

        return (
          <IndemniteCells
            key={column.id}
            assigned={assigned}
            quantity={quantity}
          />
        );
      })}
    </tr>
  );
}

function IndemniteCells({
  assigned,
  quantity,
}: {
  assigned: PaiePreviewIndemnite[];
  quantity: number;
}) {
  const unitPrices = [
    ...new Set(assigned.map((indemnite) => indemnite.montant)),
  ];
  const unitPrice = unitPrices.length === 1 ? unitPrices[0] : null;
  const rule = assigned.find((indemnite) => indemnite.regle)?.regle;

  return (
    <>
      <td className="whitespace-nowrap border-l border-[#DEDED6] px-3 py-3 text-right tabular-nums text-[#41443D]">
        {assigned.length ? quantity.toLocaleString("fr-FR") : "—"}
      </td>
      <td className="min-w-36 px-3 py-3 text-right text-[#41443D]">
        {unitPrice !== null ? (
          formatMoney(unitPrice)
        ) : rule ? (
          <span className="text-xs text-[#74766E]">{rule}</span>
        ) : assigned.length ? (
          "Variable"
        ) : (
          "—"
        )}
      </td>
    </>
  );
}
