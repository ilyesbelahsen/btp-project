import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, FileCheck2, Plus, Send, Trash2, UsersRound } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import {
  CreateCompanySchema,
  type CreateCompanyInput,
  type SubscriptionPlan,
  type TenantRole,
} from '../types';

const roleOptions: Array<{ value: TenantRole; label: string }> = [
  { value: 'PATRON', label: 'Patron' },
  { value: 'COMPTABLE', label: 'Comptable' },
  { value: 'CONDUCTEUR', label: 'Conducteur de travaux' },
  { value: 'OUVRIER', label: 'Ouvrier' },
];

function localDateValue(): string {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

type CreateCompanyFormProps = {
  plans: SubscriptionPlan[];
  isSubmitting: boolean;
  onSubmit: (input: CreateCompanyInput) => void;
};

export function CreateCompanyForm({
  plans,
  isSubmitting,
  onSubmit,
}: CreateCompanyFormProps) {
  const form = useForm<CreateCompanyInput>({
    resolver: zodResolver(CreateCompanySchema),
    defaultValues: {
      company: {
        name: '',
        legalName: '',
        siret: '',
        address: '',
        postalCode: '',
        city: '',
        phone: '',
        email: '',
      },
      offer: {
        planId: plans[0]?.id ?? '',
        contractReference: '',
        startsAt: localDateValue(),
        endsAt: '',
      },
      members: [{ firstName: '', lastName: '', email: '', role: 'PATRON' }],
    },
  });
  const members = useFieldArray({ control: form.control, name: 'members' });
  const selectedPlanId = form.watch('offer.planId');
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId);
  const memberValues = form.watch('members') ?? [];

  function planLimit(role: TenantRole) {
    if (!selectedPlan) return 0;
    return {
      OUVRIER: selectedPlan.maxWorkers,
      PATRON: selectedPlan.maxPatrons,
      COMPTABLE: selectedPlan.maxComptables,
      CONDUCTEUR: selectedPlan.maxConducteurs,
    }[role];
  }

  function roleCount(role: TenantRole) {
    return memberValues.filter((member) => member.role === role).length;
  }

  function submitForm(input: CreateCompanyInput) {
    if (!selectedPlan) {
      form.setError('offer.planId', { message: 'Sélectionnez un forfait valide.' });
      return;
    }
    const exceededRole = roleOptions.find(({ value }) => {
      const limit = planLimit(value);
      return limit !== null && roleCount(value) > limit;
    });
    if (exceededRole) {
      form.setError('members', {
        message: `Le forfait ${selectedPlan.name} ne permet pas autant de comptes « ${exceededRole.label} ».`,
      });
      return;
    }
    onSubmit(input);
  }

  return (
    <form
      className="provision-form"
      noValidate
      onSubmit={form.handleSubmit(submitForm)}
    >
      <section className="form-section">
        <div className="form-section-heading">
          <span className="section-icon"><Building2 size={18} /></span>
          <div>
            <h2>Entreprise</h2>
            <p>Informations reprises dans l’espace client.</p>
          </div>
          <span className="section-step">01</span>
        </div>
        <div className="form-grid">
          <Field label="Nom commercial" required error={form.formState.errors.company?.name?.message}>
            <input {...form.register('company.name')} placeholder="Ex. BTP Construction" />
          </Field>
          <Field label="Raison sociale" error={form.formState.errors.company?.legalName?.message}>
            <input {...form.register('company.legalName')} placeholder="Ex. BTP Construction SARL" />
          </Field>
          <Field label="SIRET" error={form.formState.errors.company?.siret?.message}>
            <input {...form.register('company.siret')} inputMode="numeric" placeholder="14 chiffres" />
          </Field>
          <Field label="E-mail de l’entreprise" error={form.formState.errors.company?.email?.message}>
            <input {...form.register('company.email')} type="email" placeholder="contact@entreprise.fr" />
          </Field>
          <Field label="Téléphone">
            <input {...form.register('company.phone')} type="tel" placeholder="+33 6 00 00 00 00" />
          </Field>
          <Field label="Adresse">
            <input {...form.register('company.address')} placeholder="Adresse du siège" />
          </Field>
          <Field label="Code postal">
            <input {...form.register('company.postalCode')} placeholder="75000" />
          </Field>
          <Field label="Ville">
            <input {...form.register('company.city')} placeholder="Paris" />
          </Field>
        </div>
      </section>

      <section className="form-section">
        <div className="form-section-heading">
          <span className="section-icon"><FileCheck2 size={18} /></span>
          <div>
            <h2>Offre et contrat</h2>
            <p>À renseigner selon le devis accepté. Aucun paiement n’est encaissé ici.</p>
          </div>
          <span className="section-step">02</span>
        </div>
        <div className="form-grid form-grid-contract">
          <Field label="Forfait choisi" required error={form.formState.errors.offer?.planId?.message}>
            <select {...form.register('offer.planId')}>
              {plans.map((plan) => (
                <option value={plan.id} key={plan.id}>
                  {plan.name} · {plan.monthlyPriceCents === null
                    ? 'sur mesure'
                    : `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(plan.monthlyPriceCents / 100)} € HT/mois`}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Référence du devis / contrat">
            <input {...form.register('offer.contractReference')} placeholder="Ex. DV-2026-014" />
          </Field>
          <Field label="Début d’accès" required error={form.formState.errors.offer?.startsAt?.message}>
            <input {...form.register('offer.startsAt')} type="date" />
          </Field>
          <Field label="Fin prévue" error={form.formState.errors.offer?.endsAt?.message}>
            <input {...form.register('offer.endsAt')} type="date" />
          </Field>
        </div>
        {selectedPlan ? (
          <div className="plan-summary">
            <strong>Capacités incluses — {selectedPlan.name}</strong>
            <p>
              {selectedPlan.maxWorkers ?? 'Sans limite'} ouvriers ·{' '}
              {selectedPlan.maxActiveChantiers ?? 'Sans limite'} chantiers actifs ·{' '}
              {selectedPlan.maxPatrons ?? 'Sans limite'} patron(s) ·{' '}
              {selectedPlan.maxComptables ?? 'Sans limite'} comptable(s) ·{' '}
              {selectedPlan.maxConducteurs ?? 'Sans limite'} conducteur(s) ·{' '}
              {selectedPlan.monthlyAiAnalysisLimit ?? 'Quota historique'} analyse(s) IA / mois
            </p>
          </div>
        ) : null}
      </section>

      <section className="form-section">
        <div className="form-section-heading">
          <span className="section-icon"><UsersRound size={18} /></span>
          <div>
            <h2>Équipe initiale</h2>
            <p>Chaque personne reçoit son invitation personnelle pour définir son mot de passe.</p>
          </div>
          <span className="section-step">03</span>
        </div>
        <div className="member-list">
          {members.fields.map((member, index) => (
            <div className="member-row" key={member.id}>
              <div className="member-role">
                <label htmlFor={`member-role-${index}`}>
                  Rôle <b className="required-mark"> *</b>
                </label>
                <select
                  id={`member-role-${index}`}
                  {...form.register(`members.${index}.role`)}
                >
                  {roleOptions.map((role) => (
                    <option
                      value={role.value}
                      key={role.value}
                      disabled={
                        role.value !== member.role &&
                        planLimit(role.value) !== null &&
                        roleCount(role.value) >= (planLimit(role.value) ?? 0)
                      }
                    >
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="member-name">
                <Field label="Prénom" required error={form.formState.errors.members?.[index]?.firstName?.message}>
                  <input {...form.register(`members.${index}.firstName`)} placeholder="Prénom" />
                </Field>
              </div>
              <div className="member-name">
                <Field label="Nom" required error={form.formState.errors.members?.[index]?.lastName?.message}>
                  <input {...form.register(`members.${index}.lastName`)} placeholder="Nom" />
                </Field>
              </div>
              <div className="member-email">
                <Field label="E-mail professionnel" required error={form.formState.errors.members?.[index]?.email?.message}>
                  <input {...form.register(`members.${index}.email`)} type="email" placeholder="prenom@entreprise.fr" />
                </Field>
              </div>
              <button
                className="icon-button remove-member"
                type="button"
                aria-label={`Retirer ${member.firstName || 'ce membre'}`}
                disabled={members.fields.length === 1}
                onClick={() => members.remove(index)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        {form.formState.errors.members?.message ? (
          <p className="field-error member-error">{form.formState.errors.members.message}</p>
        ) : null}
        <button
          className="add-member"
          type="button"
          disabled={!roleOptions.some(({ value }) => {
            const limit = planLimit(value);
            return limit === null || roleCount(value) < limit;
          })}
          onClick={() =>
            members.append({
              firstName: '',
              lastName: '',
              email: '',
              role:
                roleOptions.find(({ value }) => {
                  const limit = planLimit(value);
                  return limit === null || roleCount(value) < limit;
                })?.value ?? 'COMPTABLE',
            })
          }
        >
          <Plus size={16} /> Ajouter un membre
        </button>
      </section>

      <div className="form-footer">
        <p><ShieldCheckSmall /> Les mots de passe ne sont jamais définis ni transmis par l’administrateur.</p>
        <button className="button button-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><span className="button-spinner" /> Création…</> : <><Send size={16} /> Créer l’espace et inviter l’équipe</>}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required = false,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}{required ? <b className="required-mark"> *</b> : null}</span>
      {children}
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
}

function ShieldCheckSmall() {
  return <span className="inline-shield">✓</span>;
}
