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
    <tr className="border-t border-stone-100 hover:bg-orange-50/30">
      <th
        scope="row"
        className="whitespace-nowrap px-4 py-3 text-left font-semibold text-stone-900"
      >
        {row.lastName.toLocaleUpperCase("fr")} {row.firstName}
      </th>
      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-stone-700">
        {formatDurationMinutes(Math.round(row.totalHeuresTravaillees * 60))}
      </td>
      {zones.map((zone) => {
        const zoneHours = row.details
          .filter((detail) => detail.zoneCategorie === zone)
          .reduce((total, detail) => total + detail.heuresMajorees, 0);

        return (
          <td
            key={zone}
            className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-stone-800"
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
      <td className="whitespace-nowrap border-l border-stone-100 px-3 py-3 text-right tabular-nums text-stone-700">
        {assigned.length ? quantity.toLocaleString("fr-FR") : "—"}
      </td>
      <td className="min-w-36 px-3 py-3 text-right text-stone-700">
        {unitPrice !== null ? (
          formatMoney(unitPrice)
        ) : rule ? (
          <span className="text-xs text-stone-600">{rule}</span>
        ) : assigned.length ? (
          "Variable"
        ) : (
          "—"
        )}
      </td>
    </>
  );
}
