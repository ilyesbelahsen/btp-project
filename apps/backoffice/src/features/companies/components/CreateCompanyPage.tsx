import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, Mail, ShieldCheck } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ApiError } from '../../../services/api';
import { companiesService, type ProvisionedInvite } from '../companies.service';
import type { ProvisioningResult } from '../types';
import { CreateCompanyForm } from './CreateCompanyForm';

function DeliveryResult({ invite }: { invite: ProvisionedInvite }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const roleLabel = {
    PATRON: 'Patron',
    COMPTABLE: 'Comptable',
    CONDUCTEUR: 'Conducteur',
    OUVRIER: 'Ouvrier',
  }[invite.role];

  async function copyActivationLink() {
    if (!invite.activationUrl) return;
    try {
      await navigator.clipboard.writeText(invite.activationUrl);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <div className="delivery-row">
      <span className={`delivery-icon delivery-${invite.deliveryStatus.toLowerCase()}`}>
        <Mail size={16} />
      </span>
      <div className="delivery-copy">
        <strong>{invite.email}</strong>
        <span>{roleLabel} · {invite.deliveryStatus === 'SENT' ? 'Invitation envoyée' : invite.deliveryStatus === 'MANUAL' ? 'Lien à transmettre' : 'Envoi à relancer'}</span>
        {invite.message ? <small>{invite.message}</small> : null}
        {invite.activationUrl ? (
          <button className="text-action" type="button" onClick={copyActivationLink}>
            <Copy size={13} />
            {copied ? 'Lien copié' : 'Copier le lien d’activation'}
          </button>
        ) : null}
        {copyError ? <small role="alert">Copie impossible dans ce navigateur.</small> : null}
      </div>
    </div>
  );
}

function ProvisioningComplete({ result }: { result: ProvisioningResult }) {
  const navigate = useNavigate();
  const manualLinks = result.invitations.some((invite) => invite.activationUrl);

  return (
    <section className="completion-card">
      <div className="completion-heading">
        <span className="completion-icon"><CheckCircle2 size={22} /></span>
        <div>
          <span className="eyebrow">ESPACE CRÉÉ</span>
          <h2>{result.company.name}</h2>
          <p>Offre « {result.subscription.offerName} » · invitations préparées</p>
        </div>
      </div>
      <div className="completion-security">
        <ShieldCheck size={17} />
        <span>
          Les comptes restent inactifs jusqu’à ce que chaque personne choisisse
          son mot de passe via son invitation personnelle.
        </span>
      </div>
      {manualLinks ? (
        <div className="alert alert-warning">
          L’envoi d’e-mail n’est pas configuré en environnement local. Copiez
          chaque lien et transmettez-le directement à la personne concernée.
        </div>
      ) : null}
      <div className="delivery-list">
        {result.invitations.map((invite) => (
          <DeliveryResult key={invite.id} invite={invite} />
        ))}
      </div>
      <div className="completion-actions">
        <button
          className="button button-primary"
          type="button"
          onClick={() => navigate(`/companies/${result.company.id}`)}
        >
          Ouvrir le dossier entreprise
        </button>
        <Link className="button button-secondary" to="/companies">
          Retour aux entreprises
        </Link>
      </div>
    </section>
  );
}

export function CreateCompanyPage() {
  const queryClient = useQueryClient();
  const plans = useQuery({
    queryKey: ['plans'],
    queryFn: companiesService.listPlans,
  });
  const [provisionedCompany, setProvisionedCompany] =
    useState<ProvisioningResult | null>(null);
  const createCompany = useMutation({
    mutationFn: companiesService.createCompany,
    onSuccess: async (result) => {
      setProvisionedCompany(result);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['companies'] }),
        queryClient.invalidateQueries({ queryKey: ['platform-overview'] }),
      ]);
    },
  });
  const apiError =
    createCompany.error instanceof ApiError
      ? createCompany.error.message
      : createCompany.error?.message;

  if (provisionedCompany) {
    return <ProvisioningComplete result={provisionedCompany} />;
  }

  return (
    <div className="page-stack">
      <Link className="back-link" to="/companies">
        <ArrowLeft size={16} /> Retour aux entreprises
      </Link>
      <header className="page-heading">
        <div>
          <span className="eyebrow">NOUVEAU CLIENT</span>
          <h1>Créer un espace entreprise</h1>
          <p>Renseignez les éléments du devis accepté et préparez les invitations de l’équipe.</p>
        </div>
      </header>
      {apiError ? <div className="alert alert-error" role="alert">{apiError}</div> : null}
      {plans.isPending ? (
        <div className="table-state">Chargement des forfaits…</div>
      ) : plans.isError ? (
        <div className="alert alert-error" role="alert">{plans.error.message}</div>
      ) : (
        <CreateCompanyForm
          plans={plans.data}
          isSubmitting={createCompany.isPending}
          onSubmit={(input) => createCompany.mutate(input)}
        />
      )}
    </div>
  );
}
