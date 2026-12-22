import * as React from "react";
import { cn } from "@/lib/utils";

type KpiCardProps = {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend?: "positive" | "negative" | "neutral";
  subtitle?: string;
};

export function KpiCard({
  label,
  value,
  icon,
  trend = "neutral",
  subtitle,
}: KpiCardProps) {
  return (
    <div className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
      <div className="flex min-h-[124px] flex-col justify-between gap-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-[9px] font-semibold uppercase leading-4 tracking-[0.1em] text-[#74766E]">
            {label}
          </p>
          <div className="rounded-md bg-[#F5EDE7] p-2 text-[#D86E3B]">
            {icon}
          </div>
        </div>
        <div className="space-y-1">
          <p
            className={cn(
              "break-words text-[1.65rem] font-semibold leading-tight tracking-[-0.045em] tabular-nums text-[#252823] sm:text-[1.75rem]",
              trend === "positive" && "text-emerald-700",
              trend === "negative" && "text-red-700",
            )}
          >
            {value}
          </p>
          {subtitle ? (
            <p className="text-xs leading-5 text-[#74766E]">{subtitle}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4">
      <div className="flex min-h-[124px] flex-col justify-between">
        <div className="flex items-start justify-between">
          <div className="h-3 w-24 rounded bg-[#EAE9E3]" />
          <div className="size-9 rounded-md bg-[#EAE9E3]" />
        </div>
        <div className="space-y-2 flex-1">
          <div className="h-7 w-36 rounded bg-[#EAE9E3]" />
          <div className="h-3 w-28 rounded bg-[#EAE9E3]" />
        </div>
      </div>
    </div>
  );
}
