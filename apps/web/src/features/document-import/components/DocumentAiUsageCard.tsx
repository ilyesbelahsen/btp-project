"use client";

import { Sparkles } from "lucide-react";
import { useDocumentAiUsage } from "@/features/document-import/hooks/useDocumentAiUsage";
import { useAuthStore } from "@/stores/auth.store";

function formatCount(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(date));
}

export function DocumentAiUsageCard() {
  const role = useAuthStore((state) => state.user?.role);
  const { data: usage, isLoading, isError } = useDocumentAiUsage();

  if (role !== "PATRON") return null;

  if (isLoading) {
    return (
      <section
        aria-label="Quota mensuel d’analyses documentaires"
        className="h-36 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
      />
    );
  }

  if (isError || !usage) {
    return (
      <section
        aria-label="Quota mensuel d’analyses documentaires"
        role="alert"
        className="rounded-lg border border-red-200 bg-[#FFFEFA] p-5 text-sm text-red-700"
      >
        Impossible de charger le budget des analyses documentaires.
      </section>
    );
  }

  const progress =
    usage.monthlyLimit > 0
      ? Math.min(100, (usage.usedAnalyses / usage.monthlyLimit) * 100)
      : 100;

  return (
    <section
      aria-labelledby="document-ai-usage-title"
      className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-5"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-md bg-[#F5EDE7] p-2 text-[#D86E3B]">
          <Sparkles aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2
            id="document-ai-usage-title"
            className="text-sm font-semibold tracking-[-0.02em] text-[#252823]"
          >
            Quota mensuel d’analyses documentaires
          </h2>
          <p className="mt-1 text-xs text-[#74766E]">
            Renouvellement le {formatDate(usage.periodEnd)}
          </p>
        </div>
        <p className="shrink-0 text-right text-base font-semibold tabular-nums text-[#252823]">
          {formatCount(usage.usedAnalyses)} / {formatCount(usage.monthlyLimit)}{" "}
          analyses
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Consommation du quota mensuel d’analyses documentaires"
        aria-valuemin={0}
        aria-valuemax={usage.monthlyLimit}
        aria-valuenow={Math.min(usage.usedAnalyses, usage.monthlyLimit)}
        className="mt-5 h-1.5 overflow-hidden rounded-sm bg-[#EAE9E3]"
      >
        <div
          className="h-full rounded-sm bg-[#D86E3B] transition-[width]"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[#74766E]">
        <span>
          {formatCount(usage.usedAnalyses)} analyse
          {usage.usedAnalyses === 1 ? "" : "s"} utilisée
          {usage.usedAnalyses === 1 ? "" : "s"} ce mois
        </span>
        <span>
          {formatCount(usage.remainingAnalyses)} analyse
          {usage.remainingAnalyses === 1 ? "" : "s"} restante
          {usage.remainingAnalyses === 1 ? "" : "s"}
        </span>
      </div>
      {!usage.canAnalyze && (
        <p className="mt-2 text-xs font-medium text-amber-800">
          La limite mensuelle est atteinte. Le quota sera renouvelé le{" "}
          {formatDate(usage.periodEnd)}.
        </p>
      )}
    </section>
  );
}
