import type {
  CompanyPlan,
  PlanCapacityResource,
} from "@/features/company/plan.schema";

const resourceLabels: Record<PlanCapacityResource, string> = {
  workers: "ouvriers",
  activeChantiers: "chantiers actifs",
};

export function PlanCapacityNotice({
  plan,
  resource,
}: {
  plan: CompanyPlan;
  resource: PlanCapacityResource;
}) {
  const limit = plan.limits[resource];
  const used = plan.usage[resource];
  const reached = limit !== null && used >= limit;

  return (
    <div
      className={`rounded-md border px-4 py-3 text-sm ${
        reached
          ? "border-amber-200 bg-amber-50 text-amber-900"
          : "border-[#DEDED6] bg-[#FFFEFA] text-[#41443D]"
      }`}
      role={reached ? "alert" : "status"}
    >
      <span className="font-medium">
        Forfait {plan.name} · {resourceLabels[resource]} : {used} /{" "}
        {limit ?? "sans limite"}
      </span>
      {reached ? (
        <p className="mb-0 mt-1 text-xs">
          La limite de votre forfait est atteinte. Contactez le gestionnaire de
          votre espace pour faire évoluer votre offre.
        </p>
      ) : plan.isLegacy ? (
        <p className="mb-0 mt-1 text-xs">
          Forfait historique à reclasser. Les limites commerciales ne sont pas
          encore appliquées à votre entreprise.
        </p>
      ) : null}
    </div>
  );
}
