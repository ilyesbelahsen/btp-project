import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Clock3,
  Plus,
  UsersRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { companiesService } from '../../companies/companies.service';
import { formatDate, subscriptionLabel } from '../../companies/formatters';

export function DashboardPage() {
  const overview = useQuery({
    queryKey: ['platform-overview'],
    queryFn: companiesService.getOverview,
  });
  const companies = useQuery({
    queryKey: ['companies', 'recent'],
    queryFn: () => companiesService.findCompanies(),
  });

  const cards = [
    {
      label: 'Entreprises clientes',
      value: overview.data?.companyCount,
      icon: Building2,
      detail: 'Espaces provisionnés',
      tone: 'copper',
    },
    {
      label: 'Contrats actifs',
      value: overview.data?.activeContractCount,
      icon: BriefcaseBusiness,
      detail: 'Accès en cours',
      tone: 'green',
    },
    {
      label: 'Comptes actifs',
      value: overview.data?.activeMemberCount,
      icon: UsersRound,
      detail: 'Toutes les entreprises',
      tone: 'blue',
    },
    {
      label: 'Invitations en attente',
      value: overview.data?.pendingInvitationCount,
      icon: Clock3,
      detail: 'Liens valides non activés',
      tone: 'amber',
    },
  ];

  return (
    <div className="page-stack">
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">CONSOLE PLATEFORME</span>
          <h1>Vue d’ensemble</h1>
          <p>Gérez les entreprises clientes et leurs accès depuis un espace sécurisé.</p>
        </div>
        <Link className="button button-light" to="/companies/new">
          <Plus size={16} /> Provisionner une entreprise
        </Link>
        <div className="welcome-watermark" aria-hidden="true">B</div>
      </section>

      <section className="metric-grid" aria-label="Indicateurs plateforme">
        {cards.map(({ label, value, icon: Icon, detail, tone }) => (
          <article className="metric-card" key={label}>
            <div className="metric-card-top">
              <span>{label}</span>
              <span className={`metric-icon metric-${tone}`}><Icon size={17} /></span>
            </div>
            <strong className="metric-value">
              {overview.isPending ? <span className="metric-skeleton" /> : value ?? '—'}
            </strong>
            <small>{detail}</small>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="table-toolbar">
          <div className="table-title">
            <div>
              <span className="eyebrow">SUIVI CLIENT</span>
              <h2>Entreprises récentes</h2>
            </div>
            <span>{companies.data?.length ?? 0} comptes</span>
          </div>
          <Link className="inline-link" to="/companies">
            Toutes les entreprises <ArrowRight size={15} />
          </Link>
        </div>
        {companies.isPending ? (
          <div className="table-state">Chargement des entreprises…</div>
        ) : companies.isError ? (
          <div className="table-state table-error" role="alert">{companies.error.message}</div>
        ) : companies.data.length === 0 ? (
          <div className="empty-state compact-empty">
            <span className="empty-icon"><Building2 size={20} /></span>
            <h3>Votre portefeuille client est prêt à démarrer</h3>
            <p>Créez un espace après acceptation du devis et invitez le responsable de l’entreprise.</p>
            <Link className="button button-primary" to="/companies/new">
              <Plus size={16} /> Créer le premier espace
            </Link>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Entreprise</th>
                  <th>Offre attribuée</th>
                  <th>Équipe activée</th>
                  <th>Échéance du contrat</th>
                  <th><span className="sr-only">Ouvrir</span></th>
                </tr>
              </thead>
              <tbody>
                {companies.data.slice(0, 6).map((company) => {
                  const subscription = company.subscriptions[0];
                  return (
                    <tr key={company.id}>
                      <td>
                        <Link className="company-name-link" to={`/companies/${company.id}`}>
                          <span className="company-table-icon"><Building2 size={17} /></span>
                          <span>
                            <strong>{company.name}</strong>
                            <small>{company.legalName ?? company.city ?? 'Entreprise cliente'}</small>
                          </span>
                        </Link>
                      </td>
                      <td>
                        {subscription ? (
                          <span className="offer-cell">
                            <strong>{subscription.offerName}</strong>
                            <small>{subscriptionLabel(subscription.status)}</small>
                          </span>
                        ) : '—'}
                      </td>
                      <td>{company.activeMemberCount} / {company.memberCount}</td>
                      <td>{formatDate(subscription?.endsAt ?? null)}</td>
                      <td>
                        <Link className="row-open" to={`/companies/${company.id}`} aria-label={`Ouvrir ${company.name}`}>
                          <ArrowRight size={15} />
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
      <p className="dashboard-note">
        Les comptes clients sont créés par invitation. Aucun mot de passe n’est généré ou transmis par le back-office.
      </p>
    </div>
  );
}
