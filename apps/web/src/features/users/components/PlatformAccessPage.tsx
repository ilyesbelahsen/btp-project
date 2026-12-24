"use client";

import {
  Calculator,
  Crown,
  Mail,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { useCompanyPlan } from "@/features/company/hooks/useCompanyProfile";
import { useCompanyProfile } from "@/features/company/hooks/useCompanyProfile";
import { useAuthStore } from "@/stores/auth.store";
import { useCompanyAccounts } from "@/features/users/hooks/useCompanyAccounts";
import type { CompanyAccount } from "@/features/users/users.service";
import type { AuthUser } from "@/features/auth/types";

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

const ROLE_LABELS: Record<CompanyAccount["role"], string> = {
  PATRON: "Patron",
  COMPTABLE: "Comptable",
  CONDUCTEUR: "Conducteur de travaux",
};

const ACCESS_STATUS: Record<
  CompanyAccount["status"],
  { label: string; className: string }
> = {
  ACTIVE: {
    label: "Actif",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  },
  INVITATION_PENDING: {
    label: "Invitation en attente",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  INACTIVE: {
    label: "Inactif",
    className: "bg-stone-100 text-stone-600 ring-stone-200",
  },
};

const SUPPORT_EMAIL = "support@btp-manager.fr";

function supportRequestHref(
  companyName: string | undefined,
  requester: AuthUser | null,
) {
  const company = companyName?.trim() || "mon entreprise";
  const requesterName = `${requester?.firstName ?? ""} ${requester?.lastName ?? ""}`.trim();
  const subject = `Demande d’ajout d’un compte — ${company}`;
  const body = [
    "Bonjour,",
    "",
    `Je vous contacte au nom de ${company} afin de solliciter la création d’un compte supplémentaire sur notre espace BTP Manager.`,
    "",
    "Informations sur le compte souhaité :",
    "- Rôle : [à préciser]",
    "- Nom et prénom : [à préciser]",
    "- Adresse e-mail à inviter : [à préciser]",
    "",
    "Pourriez-vous m’indiquer les modalités de création et, le cas échéant, l’incidence sur notre forfait avant activation ?",
    "",
    "Je vous remercie pour votre accompagnement.",
    "",
    "Bien cordialement,",
    requesterName || "[Votre nom et prénom]",
    requester?.email ?? "[Votre adresse e-mail]",
  ].join("\n");

  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function PlatformAccessPage() {
  const user = useAuthStore((state) => state.user);
  const companyId = user?.companyId;
  const accountsQuery = useCompanyAccounts(companyId);
  const planQuery = useCompanyPlan();
  const profileQuery = useCompanyProfile(companyId);
  const isLoading = accountsQuery.isPending || planQuery.isPending;
  const errorQuery = accountsQuery.isError ? accountsQuery : planQuery;

  return (
    <div className="min-h-[calc(100vh-65px)] bg-[#F6F5F1] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-7">
        <PageHeader
          eyebrow="Administration de l’entreprise"
          title="Accès à la plateforme"
          description="Consultez les comptes de votre équipe, leurs rôles et les places incluses dans votre forfait."
        />

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {ACCOUNT_ROLES.map(({ role }) => (
              <div
                key={role}
                aria-hidden="true"
                className="h-36 animate-pulse rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
              />
            ))}
          </div>
        ) : errorQuery.isError ? (
          <section
            role="alert"
            className="rounded-lg border border-red-200 bg-[#FFFEFA] p-5 text-sm text-red-700"
          >
            <p>
              Impossible de charger les comptes ou les capacités du forfait.
            </p>
            <p className="mt-1 text-xs">
              {errorQuery.error instanceof Error
                ? errorQuery.error.message
                : "Une erreur inattendue est survenue."}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 rounded-[4px]"
              onClick={() => {
                void Promise.all([
                  accountsQuery.refetch(),
                  planQuery.refetch(),
                ]);
              }}
            >
              Réessayer
            </Button>
          </section>
        ) : accountsQuery.data && planQuery.data ? (
          <div className="space-y-6">
            <section aria-labelledby="plan-capacities-heading">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#74766E]">
                    Forfait {planQuery.data.name}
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
                  const used = planQuery.data.usage[resource];
                  const limit = planQuery.data.limits[resource];
                  const remaining =
                    limit === null ? null : Math.max(limit - used, 0);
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

            <section
              aria-labelledby="company-accounts-heading"
              className="overflow-hidden rounded-lg border border-[#DEDED6] bg-[#FFFEFA]"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#DEDED6] px-4 py-4 sm:px-5">
                <div>
                  <h2
                    id="company-accounts-heading"
                    className="text-base font-semibold text-[#252823]"
                  >
                    Comptes de l’entreprise
                  </h2>
                  <p className="mt-1 text-xs text-[#74766E]">
                    {accountsQuery.data.length} compte
                    {accountsQuery.data.length === 1 ? "" : "s"} répertorié
                    {accountsQuery.data.length === 1 ? "" : "s"}
                    {profileQuery.data?.name
                      ? ` · ${profileQuery.data.name}`
                      : ""}
                  </p>
                </div>
              </div>

              {accountsQuery.data.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-[#74766E]">
                  Aucun compte n’est associé à cette entreprise.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-[#F6F5F1] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
                      <tr>
                        <th scope="col" className="px-5 py-3">
                          Utilisateur
                        </th>
                        <th scope="col" className="px-5 py-3">
                          Rôle
                        </th>
                        <th scope="col" className="px-5 py-3">
                          Adresse e-mail
                        </th>
                        <th scope="col" className="px-5 py-3">
                          Accès
                        </th>
                        <th scope="col" className="px-5 py-3">
                          Créé le
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEEDE7]">
                      {accountsQuery.data.map((account) => {
                        const status = ACCESS_STATUS[account.status];

                        return (
                          <tr key={account.id}>
                            <td className="whitespace-nowrap px-5 py-3.5 font-medium text-[#252823]">
                              {account.firstName} {account.lastName}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-[#41443D]">
                              {ROLE_LABELS[account.role]}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-[#41443D]">
                              {account.email}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${status.className}`}
                              >
                                {status.label}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-xs text-[#74766E]">
                              {formatCreatedAt(account.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        ) : null}

        <section className="flex flex-col gap-4 rounded-lg border border-[#E8C6B3] bg-[#F9F1EC] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm font-semibold text-[#432D22]">
              Besoin d’un compte supplémentaire ?
            </p>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#6D5143]">
              Notre équipe support peut vous accompagner pour ajouter un accès
              ou faire évoluer les capacités de votre forfait.
            </p>
          </div>
          <a
            href={supportRequestHref(profileQuery.data?.name, user)}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-[4px] bg-[#252823] px-4 text-sm font-semibold text-[#FFFEFA] transition-colors hover:bg-[#41443D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D86E3B]"
          >
            <Mail className="size-4" />
            Contacter le support
          </a>
        </section>
      </div>
    </div>
  );
}
