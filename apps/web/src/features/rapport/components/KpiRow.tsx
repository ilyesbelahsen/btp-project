import { cn } from "@/lib/utils";

export function KpiRow({
  label,
  value,
  variant = "default",
  sublabel,
}: {
  label: string;
  value: string;
  variant?: "default" | "positive" | "negative" | "neutral";
  sublabel?: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-[#DEDED6] bg-[#FFFEFA] px-4 py-3">
      <div>
        <p className="text-sm font-medium text-[#41443D]">{label}</p>
        {sublabel && <p className="text-xs text-[#74766E]">{sublabel}</p>}
      </div>
      <span
        className={cn("text-sm font-semibold tabular-nums", {
          "text-[#252823]": variant === "default" || variant === "neutral",
          "text-emerald-700": variant === "positive",
          "text-red-700": variant === "negative",
        })}
      >
        {value}
      </span>
    </div>
  );
}
