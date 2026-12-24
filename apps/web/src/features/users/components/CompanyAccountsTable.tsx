"use client";

import type { CompanyAccount } from "@/features/users/users.service";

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

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function CompanyAccountsTable({
  accounts,
  companyName,
}: {
  accounts: CompanyAccount[];
  companyName: string | undefined;
}) {
  return (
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
            {accounts.length} compte{accounts.length === 1 ? "" : "s"} répertorié
            {accounts.length === 1 ? "" : "s"}
            {companyName ? ` · ${companyName}` : ""}
          </p>
        </div>
      </div>
      {accounts.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-[#74766E]">
          Aucun compte n’est associé à cette entreprise.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-[#F6F5F1] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#74766E]">
              <tr>
                <th scope="col" className="px-5 py-3">Utilisateur</th>
                <th scope="col" className="px-5 py-3">Rôle</th>
                <th scope="col" className="px-5 py-3">Adresse e-mail</th>
                <th scope="col" className="px-5 py-3">Accès</th>
                <th scope="col" className="px-5 py-3">Créé le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDE7]">
              {accounts.map((account) => {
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
  );
}
