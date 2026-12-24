import { useQuery } from '@tanstack/react-query';
import { Building2, ChevronRight, Search, UserRoundPlus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { companiesService } from '../companies.service';
import { formatDate, subscriptionLabel } from '../formatters';

export function CompanyListPage() {
  const [search, setSearch] = useState('');
  const companies = useQuery({
    queryKey: ['companies', search],
    queryFn: () => companiesService.findCompanies(search),
  });

  return (
    <div className="page-stack">
      <header className="page-heading page-heading-row">
        <div>
          <span className="eyebrow">PORTefeuille CLIENTS</span>
          <h1>Entreprises</h1>
          <p>Les espaces clients, leurs offres et les accès de leurs équipes.</p>
        </div>
        <Link className="button button-primary" to="/companies/new">
          <Building2 size={16} /> Créer une entreprise
        </Link>
      </header>

      <section className="panel">
        <div className="table-toolbar">
          <div className="table-title">
            <h2>Comptes clients</h2>
            <span>{companies.data?.length ?? 0} affichés</span>
          </div>
          <label className="search-box">
            <Search size={16} />
            <input
              aria-label="Rechercher une entreprise"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Entreprise, raison sociale ou SIRET"
            />
          </label>
        </div>
        {companies.isPending ? (
          <div className="table-state">Chargement des entreprises…</div>
        ) : companies.isError ? (
          <div className="table-state table-error" role="alert">{companies.error.message}</div>
        ) : companies.data.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon"><UserRoundPlus size={21} /></span>
            <h3>{search ? 'Aucun résultat' : 'Aucune entreprise pour le moment'}</h3>
            <p>{search ? 'Essayez un autre nom, une raison sociale ou un SIRET.' : 'Après validation d’un devis, créez le premier espace client.'}</p>
            {!search ? (
              <Link className="button button-primary" to="/companies/new">
                Créer une entreprise
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Entreprise</th>
                  <th>Offre</th>
                  <th>Équipe</th>
                  <th>Contrat</th>
                  <th>Création</th>
                  <th><span className="sr-only">Ouvrir</span></th>
                </tr>
              </thead>
              <tbody>
                {companies.data.map((company) => {
                  const subscription = company.subscriptions[0];
                  return (
                    <tr key={company.id}>
                      <td>
                        <Link className="company-name-link" to={`/companies/${company.id}`}>
                          <span className="company-table-icon"><Building2 size={17} /></span>
                          <span>
                            <strong>{company.name}</strong>
                            <small>{company.legalName ?? company.siret ?? company.city ?? '—'}</small>
                          </span>
                        </Link>
                      </td>
                      <td>
                        <span className="offer-cell">
                          <strong>{company.plan.name}</strong>
                          <small>
                            {company.plan.isLegacy
                              ? 'À reclasser'
                              : subscription
                                ? subscriptionLabel(subscription.status)
                                : 'Forfait attribué'}
                          </small>
                        </span>
                      </td>
                      <td>
                        <span className="member-count">
                          <strong>{company.activeMemberCount}</strong>
                          <small> / {company.memberCount} activés</small>
                        </span>
                      </td>
                      <td>{subscription ? formatDate(subscription.endsAt) : '—'}</td>
                      <td>{formatDate(company.createdAt)}</td>
                      <td>
                        <Link className="row-open" to={`/companies/${company.id}`} aria-label={`Ouvrir ${company.name}`}>
                          <ChevronRight size={17} />
                        </Link>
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
  );
}
