import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  leading?: ReactNode;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  leading,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-4 border-b border-[#DEDED6] pb-5 sm:flex-row sm:items-end">
      <div className={cn("min-w-0", leading && "flex items-center gap-3")}>
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0">
          <p className="mb-2 flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]">
            <span aria-hidden="true" className="h-px w-[22px] bg-[#D86E3B]" />
            {eyebrow}
          </p>
          <h1 className="text-balance text-[clamp(1.75rem,2.4vw,2.25rem)] font-medium leading-[1.12] tracking-[-0.045em] text-[#252823]">
            {title}
          </h1>
          {description != null && (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#41443D]">
              {description}
            </p>
          )}
        </div>
      </div>
      {action && (
        <div className="flex shrink-0 items-center gap-2 self-start sm:self-end sm:pb-1">
          {action}
        </div>
      )}
    </header>
  );
}
