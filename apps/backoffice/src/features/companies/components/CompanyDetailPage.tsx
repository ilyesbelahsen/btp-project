import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  FileText,
  MailPlus,
  RefreshCw,
  ShieldCheck,
  UserRound,
  UserRoundPlus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../../../services/api';
import { companiesService, type ProvisionedInvite } from '../companies.service';
import { formatDate, roleLabel, subscriptionLabel } from '../formatters';
import {
  InviteMemberSchema,
  type CompanyMember,
  type InviteMemberInput,
  type CompanyPlan,
  type TenantRole,
} from '../types';

const roleOptions: Array<{ value: TenantRole; label: string }> = [
  { value: 'PATRON', label: 'Patron' },
  { value: 'COMPTABLE', label: 'Comptable' },
  { value: 'CONDUCTEUR', label: 'Conducteur de travaux' },
  { value: 'OUVRIER', label: 'Ouvrier' },
];

function MemberInvitePanel({
  companyId,
  onInvited,
}: {
  companyId: string;
  onInvited: (invitations: ProvisionedInvite[]) => void;
}) {
  const form = useForm<InviteMemberInput>({
    resolver: zodResolver(InviteMemberSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      role: 'COMPTABLE',
    },
  });
  const queryClient = useQueryClient();
  const invite = useMutation({
    mutationFn: (member: InviteMemberInput) =>
      companiesService.inviteMembers(companyId, [member]),
    onSuccess: async (result) => {
      onInvited(result.invitations);
      form.reset({ firstName: '', lastName: '', email: '', role: 'COMPTABLE' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['company', companyId] }),
        queryClient.invalidateQueries({ queryKey: ['platform-overview'] }),
      ]);
    },
  });

  return (
    <form
      className="invite-form"
      noValidate
      onSubmit={form.handleSubmit((member) => invite.mutate(member))}
    >
      {invite.error ? (
        <div className="alert alert-error" role="alert">
          {invite.error instanceof ApiError ? invite.error.message : invite.error.message}
        </div>
      ) : null}
      <div className="invite-form-grid">
        <Field label="Prénom" error={form.formState.errors.firstName?.message}>
          <input {...form.register('firstName')} placeholder="Prénom" />
        </Field>
        <Field label="Nom" error={form.formState.errors.lastName?.message}>
          <input {...form.register('lastName')} placeholder="Nom" />
        </Field>
        <Field label="E-mail professionnel" error={form.formState.errors.email?.message}>
          <input {...form.register('email')} type="email" placeholder="prenom@entreprise.fr" />
        </Field>
        <Field label="Rôle">
          <select {...form.register('role')}>
            {roleOptions.map((role) => (
              <option value={role.value} key={role.value}>{role.label}</option>
            ))}
          </select>
        </Field>
      </div>
      <button className="button button-primary" type="submit" disabled={invite.isPending}>
        {invite.isPending ? <><span className="button-spinner" /> Envoi…</> : <><MailPlus size={16} /> Envoyer l’invitation</>}
      </button>
    </form>
  );
}

function InviteStatus({ member }: { member: CompanyMember }) {
  if (member.isActive) {
    return <span className="status-pill status-active"><span /> Actif</span>;
  }
  if (member.invitation && !member.invitation.acceptedAt) {
    return <span className="status-pill status-pending"><span /> Invitation en attente</span>;
  }
  return <span className="status-pill status-inactive"><span /> Suspendu</span>;
}

function InvitationDeliveryCard({
  invite,
  companyId,
  onResent,
}: {
  invite: ProvisionedInvite;
  companyId: string;
  onResent: (invite: ProvisionedInvite) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const queryClient = useQueryClient();
  const resend = useMutation({
    mutationFn: () => companiesService.resendInvitation(invite.id),
    onSuccess: async (result) => {
      onResent(result);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['company', companyId] }),
        queryClient.invalidateQueries({ queryKey: ['platform-overview'] }),
      ]);
    },
  });

  async function copyLink() {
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
    <div className="invite-result-card">
      <div className={`delivery-icon delivery-${invite.deliveryStatus.toLowerCase()}`}>
        <MailPlus size={15} />
      </div>
      <div className="invite-result-content">
        <strong>{invite.email}</strong>
        <span>{roleLabel(invite.role)} · {invite.deliveryStatus === 'SENT' ? 'e-mail envoyé' : invite.deliveryStatus === 'MANUAL' ? 'lien à transmettre' : 'envoi à vérifier'}</span>
        {invite.activationUrl ? (
          <button className="text-action" type="button" onClick={copyLink}>
            <Copy size={13} /> {copied ? 'Lien copié' : 'Copier le lien d’activation'}
          </button>
        ) : null}
        {copyError ? <small className="field-error">Copie impossible dans ce navigateur.</small> : null}
      </div>
      {invite.deliveryStatus === 'FAILED' ? (
        <button
          className="icon-button"
          type="button"
          aria-label={`Renvoyer l’invitation à ${invite.email}`}
          disabled={resend.isPending}
          onClick={() => resend.mutate()}
        >
          <RefreshCw size={15} />
        </button>
      ) : null}
      {resend.error ? <small className="field-error">{resend.error.message}</small> : null}
    </div>
  );
}

function MemberActions({
  member,
  companyId,
  onResent,
}: {
  member: CompanyMember;
  companyId: string;
  onResent: (invite: ProvisionedInvite) => void;
}) {
  const queryClient = useQueryClient();
  const resend = useMutation({
    mutationFn: () =>
      companiesService.resendInvitation(member.invitation?.id ?? ''),
    onSuccess: async (invite) => {
      onResent(invite);
      await queryClient.invalidateQueries({ queryKey: ['company', companyId] });
    },
  });
  const updateStatus = useMutation({
    mutationFn: (isActive: boolean) =>
      companiesService.setMemberStatus(member.id, isActive),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['company', companyId] });
    },
  });
  const invitationPending =
    member.invitation && !member.invitation.acceptedAt;
  const canChangeStatus = !invitationPending;

  return (
    <div className="member-actions">
      {invitationPending ? (
        <button
          className="icon-button"
          type="button"
          title="Renvoyer l’invitation"
          aria-label={`Renvoyer l’invitation à ${member.email}`}
          disabled={resend.isPending}
          onClick={() => resend.mutate()}
        >
          {resend.isPending ? <span className="button-spinner" /> : <RefreshCw size={15} />}
        </button>
      ) : null}
      {canChangeStatus ? (
        <button
          className={`text-action ${member.isActive ? 'danger-action' : ''}`}
          type="button"
          disabled={updateStatus.isPending}
          onClick={() => updateStatus.mutate(!member.isActive)}
        >
          {member.isActive ? 'Suspendre' : 'Réactiver'}
        </button>
      ) : null}
      {resend.error ? <small className="field-error">{resend.error.message}</small> : null}
      {updateStatus.error ? <small className="field-error">{updateStatus.error.message}</small> : null}
    </div>
  );
}

function PlanAssignmentPanel({
  companyId,
  currentPlan,
}: {
  companyId: string;
  currentPlan: CompanyPlan;
}) {
  const queryClient = useQueryClient();
  const plans = useQuery({
    queryKey: ['plans'],
    queryFn: companiesService.listPlans,
  });
  const [selectedPlanId, setSelectedPlanId] = useState(currentPlan.id);
  const updatePlan = useMutation({
    mutationFn: () =>
      companiesService.setCompanyPlan(companyId, selectedPlanId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['company', companyId] }),
        queryClient.invalidateQueries({ queryKey: ['companies'] }),
        queryClient.invalidateQueries({ queryKey: ['platform-overview'] }),
      ]);
    },
  });

  useEffect(() => setSelectedPlanId(currentPlan.id), [currentPlan.id]);

  const selectedPlan = plans.data?.find((plan) => plan.id === selectedPlanId);
  const formatLimit = (limit: number | null) =>
    limit === null ? 'Sans limite' : limit.toLocaleString('fr-FR');

  return (
    <section className="panel plan-assignment-panel">
      <div className="panel-heading">
        <span className="section-icon"><ShieldCheck size={17} /></span>
        <div>
          <h2>Forfait appliqué</h2>
          <p>
            {currentPlan.isLegacy
              ? 'Compte historique : aucun plafond de forfait avant reclassement.'
              : `Forfait actuel : ${currentPlan.name}`}
          </p>
        </div>
      </div>
      {plans.isPending ? (
        <div className="table-state">Chargement des forfaits…</div>
      ) : plans.isError ? (
        <div className="alert alert-error" role="alert">{plans.error.message}</div>
      ) : (
        <>
          <label className="field">
            <span>Attribuer un forfait</span>
            <select
              value={selectedPlanId}
              onChange={(event) => setSelectedPlanId(event.target.value)}
            >
              {plans.data.map((plan) => (
                <option value={plan.id} key={plan.id}>
                  {plan.name} · {plan.monthlyPriceCents === null
                    ? 'sur mesure'
                    : `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(plan.monthlyPriceCents / 100)} € HT/mois`}
                </option>
              ))}
            </select>
          </label>
          {selectedPlan ? (
            <p className="plan-summary">
              {formatLimit(selectedPlan.maxWorkers)} ouvriers ·{' '}
              {formatLimit(selectedPlan.maxActiveChantiers)} chantiers actifs ·{' '}
              {formatLimit(selectedPlan.maxPatrons)} patron(s) ·{' '}
              {formatLimit(selectedPlan.maxComptables)} comptable(s) ·{' '}
              {formatLimit(selectedPlan.maxConducteurs)} conducteur(s) ·{' '}
              {formatLimit(selectedPlan.monthlyAiAnalysisLimit)} analyse(s) IA / mois
            </p>
          ) : null}
          {updatePlan.isError ? (
            <div className="alert alert-error" role="alert">
              {updatePlan.error instanceof ApiError
                ? updatePlan.error.message
                : updatePlan.error.message}
            </div>
          ) : null}
          <button
            className="button button-primary"
            type="button"
            disabled={updatePlan.isPending || selectedPlanId === currentPlan.id}
            onClick={() => updatePlan.mutate()}
          >
            {updatePlan.isPending ? 'Mise à jour…' : 'Appliquer le forfait'}
          </button>
        </>
      )}
    </section>
  );
}

export function CompanyDetailPage() {
  const { companyId } = useParams<{ companyId: string }>();
  const [newInvitations, setNewInvitations] = useState<ProvisionedInvite[]>([]);
  const company = useQuery({
    queryKey: ['company', companyId],
    queryFn: () => companiesService.findCompany(companyId ?? ''),
    enabled: Boolean(companyId),
  });

  if (company.isPending) {
    return <div className="table-state">Chargement du dossier entreprise…</div>;
  }
  if (company.isError) {
    return (
      <div className="page-stack">
        <Link className="back-link" to="/companies"><ArrowLeft size={16} /> Entreprises</Link>
        <div className="alert alert-error" role="alert">{company.error.message}</div>
      </div>
    );
  }
  const details = company.data;
  const subscription = details.subscriptions[0] ?? null;

  return (
    <div className="page-stack">
      <Link className="back-link" to="/companies"><ArrowLeft size={16} /> Retour aux entreprises</Link>
      <header className="company-detail-heading">
        <div className="company-detail-title">
          <span className="detail-company-icon"><Building2 size={22} /></span>
          <div>
            <span className="eyebrow">DOSSIER CLIENT</span>
            <h1>{details.name}</h1>
            <p>{details.legalName ?? 'Entreprise cliente'}{details.siret ? ` · SIRET ${details.siret}` : ''}</p>
          </div>
        </div>
        <span className={`status-pill ${subscription?.status === 'ACTIVE' ? 'status-active' : 'status-inactive'}`}>
          <span /> {subscription ? subscriptionLabel(subscription.status) : 'Sans offre'}
        </span>
      </header>

      <div className="detail-grid">
        <section className="panel detail-card">
          <div className="panel-heading">
            <span className="section-icon"><FileText size={17} /></span>
            <div><h2>Offre et contrat</h2><p>Conditions de l’espace client</p></div>
          </div>
          {subscription ? (
            <dl className="detail-list">
              <div><dt>Forfait appliqué</dt><dd>{details.plan.name}</dd></div>
              <div><dt>Libellé contrat</dt><dd>{subscription.offerName}</dd></div>
              <div><dt>Statut</dt><dd>{subscriptionLabel(subscription.status)}</dd></div>
              <div><dt>Référence</dt><dd>{subscription.contractReference ?? '—'}</dd></div>
              <div><dt>Date de début</dt><dd>{formatDate(subscription.startsAt)}</dd></div>
              <div><dt>Fin prévue</dt><dd>{formatDate(subscription.endsAt)}</dd></div>
            </dl>
          ) : (
            <div className="inline-empty">Aucune offre n’est associée à cette entreprise.</div>
          )}
        </section>
        <section className="panel detail-card">
          <div className="panel-heading">
            <span className="section-icon"><Building2 size={17} /></span>
            <div><h2>Coordonnées</h2><p>Informations de l’entreprise</p></div>
          </div>
          <dl className="detail-list">
            <div><dt>E-mail</dt><dd>{details.email ?? '—'}</dd></div>
            <div><dt>Téléphone</dt><dd>{details.phone ?? '—'}</dd></div>
            <div><dt>Adresse</dt><dd>{[details.address, details.postalCode, details.city].filter(Boolean).join(', ') || '—'}</dd></div>
            <div><dt>Espace créé le</dt><dd>{formatDate(details.createdAt)}</dd></div>
          </dl>
        </section>
      </div>

      <PlanAssignmentPanel companyId={details.id} currentPlan={details.plan} />

      {newInvitations.length > 0 ? (
        <section className="panel invitation-results">
          <div className="panel-heading">
            <span className="section-icon"><Check size={17} /></span>
            <div><h2>Invitations préparées</h2><p>Les liens de développement restent visibles uniquement pour vous.</p></div>
          </div>
          {newInvitations.map((invite) => (
            <InvitationDeliveryCard
              key={invite.id}
              invite={invite}
              companyId={details.id}
              onResent={(updatedInvite) => setNewInvitations([updatedInvite])}
            />
          ))}
        </section>
      ) : null}

      <section className="panel team-panel">
        <div className="table-toolbar">
          <div className="table-title">
            <div>
              <span className="eyebrow">ACCÈS ENTREPRISE</span>
              <h2>Équipe cliente</h2>
            </div>
            <span>{details.users.filter((user) => user.isActive).length} activés · {details.users.length} comptes</span>
          </div>
        </div>
        {details.users.length === 0 ? (
          <div className="inline-empty">Aucun compte n’a encore été créé.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Membre</th><th>Rôle</th><th>État</th><th>Ajouté</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {details.users.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="member-name-cell">
                        <span className="member-avatar"><UserRound size={15} /></span>
                        <span><strong>{member.firstName} {member.lastName}</strong><small>{member.email}</small></span>
                      </div>
                    </td>
                    <td><span className={`role-badge role-${member.role.toLowerCase()}`}>{roleLabel(member.role)}</span></td>
                    <td><InviteStatus member={member} /></td>
                    <td>{formatDate(member.createdAt)}</td>
                    <td>
                      <MemberActions
                        member={member}
                        companyId={details.id}
                        onResent={(invite) => setNewInvitations([invite])}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel invite-panel">
        <div className="panel-heading">
          <span className="section-icon"><UserRoundPlus size={17} /></span>
          <div><h2>Inviter un membre</h2><p>Le nouveau membre définira son propre mot de passe.</p></div>
        </div>
        <MemberInvitePanel
          companyId={details.id}
          onInvited={(invitations) => setNewInvitations(invitations)}
        />
      </section>
      <p className="dashboard-note"><ShieldCheck size={14} /> Chaque compte est individuel et limité aux données de cette entreprise.</p>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
}
