export function TaskListSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3].map((index) => (
        <div
          key={index}
          className="h-16 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
        />
      ))}
    </div>
  );
}

export function TaskSummary({
  count,
  total,
  prixVente,
}: {
  count: number;
  total: number;
  prixVente: number;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DEDED6] bg-[#ECEBE5] px-4 py-3 text-sm">
      <span className="font-medium text-[#74766E]">
        {count} tâche{count > 1 ? "s" : ""}
      </span>
      <span className="font-semibold tabular-nums text-[#252823]">
        Total HT :{" "}
        {total.toLocaleString("fr-FR", {
          style: "currency",
          currency: "EUR",
        })}
        <span className="ml-2 font-normal text-[#74766E]">
          / Prix de vente HT :{" "}
          {prixVente.toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR",
          })}
        </span>
      </span>
    </div>
  );
}
