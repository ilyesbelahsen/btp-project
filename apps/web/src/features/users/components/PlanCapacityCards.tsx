"use client";

import { Calculator, Crown, UsersRound } from "lucide-react";
import type { CompanyPlan } from "@/features/company/plan.schema";

const ACCOUNT_ROLES = [
  { role: "PATRON", label: "Patrons", resource: "patrons", icon: Crown },
  {
    role: "COMPTABLE",
    label: "Comptables",
    resource: "comptables",
    icon: Calculator,
  },
  {
    role: "CONDUCTEUR",
    label: "Conducteurs",
    resource: "conducteurs",
    icon: UsersRound,
  },
] as const;

export function PlanCapacityCards({
  plan,
}: {
  plan: CompanyPlan;
}) {
  return (
    <section aria-labelledby="plan-capacities-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]">
            Forfait {plan.name}
          </p>
          <h2
            id="plan-capacities-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-[#252823]"
          >
            Places par rôle
          </h2>
        </div>
        <p className="text-xs text-[#74766E]">
          Les invitations en attente comptent dans les places utilisées.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ACCOUNT_ROLES.map(({ role, label, resource, icon: Icon }) => {
          const used = plan.usage[resource];
          const limit = plan.limits[resource];
          const remaining = limit === null ? null : Math.max(limit - used, 0);
          const progress =
            limit === null || limit === 0
              ? 0
              : Math.min((used / limit) * 100, 100);

          return (
            <article
              key={role}
              className="rounded-lg border border-[#DEDED6] bg-[#FFFEFA] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-md bg-[#F5E9E1] text-[#B65326]">
                    <Icon className="size-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-[#252823]">
                    {label}
                  </h3>
                </div>
                <span className="font-mono text-sm font-semibold text-[#252823]">
                  {used}
                  <span className="font-normal text-[#74766E]">
                    {limit === null ? " / ∞" : ` / ${limit}`}
                  </span>
                </span>
              </div>
              <div
                aria-hidden="true"
                className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#EAE9E3]"
              >
                <div
                  className={`h-full rounded-full ${
                    remaining === 0 ? "bg-amber-500" : "bg-[#D86E3B]"
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[#74766E]">
                {remaining === null
                  ? "Aucune limite de comptes"
                  : remaining === 0
                    ? "Aucune place restante"
                    : `${remaining} place${remaining === 1 ? "" : "s"} restante${remaining === 1 ? "" : "s"}`}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
