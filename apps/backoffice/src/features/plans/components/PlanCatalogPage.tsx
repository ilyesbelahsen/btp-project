import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Package, Pencil, Save, Sparkles, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { plansService } from '../plans.service';
import {
  UpdatePlanSchema,
  type SubscriptionPlan,
  type UpdatePlanInput,
} from '../types';

type PlanDraft = {
  name: string;
  monthlyPriceEuros: string;
  maxWorkers: string;
  maxActiveChantiers: string;
  maxPatrons: string;
  maxComptables: string;
  maxConducteurs: string;
  monthlyAiAnalysisLimit: string;
  isSellable: boolean;
};

const planFeatures = [
  { key: 'maxWorkers', label: 'Ouvriers' },
  { key: 'maxActiveChantiers', label: 'Chantiers actifs' },
  { key: 'maxPatrons', label: 'Patrons' },
  { key: 'maxComptables', label: 'Comptables' },
  { key: 'maxConducteurs', label: 'Conducteurs' },
  { key: 'monthlyAiAnalysisLimit', label: 'Analyses IA / mois' },
] as const;

function formatPrice(priceCents: number | null) {
  if (priceCents === null) return '—';
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(priceCents / 100);
}

function formatLimit(limit: number | null) {
  return limit === null ? 'Sans limite' : limit.toLocaleString('fr-FR');
}

function toDraft(plan: SubscriptionPlan): PlanDraft | null {
  if (
    plan.monthlyPriceCents === null ||
    plan.maxWorkers === null ||
    plan.maxActiveChantiers === null ||
    plan.maxPatrons === null ||
    plan.maxComptables === null ||
    plan.maxConducteurs === null ||
    plan.monthlyAiAnalysisLimit === null
  ) {
    return null;
  }

  return {
    name: plan.name,
    monthlyPriceEuros: (plan.monthlyPriceCents / 100).toString(),
    maxWorkers: plan.maxWorkers.toString(),
    maxActiveChantiers: plan.maxActiveChantiers.toString(),
    maxPatrons: plan.maxPatrons.toString(),
    maxComptables: plan.maxComptables.toString(),
    maxConducteurs: plan.maxConducteurs.toString(),
    monthlyAiAnalysisLimit: plan.monthlyAiAnalysisLimit.toString(),
    isSellable: plan.isSellable,
  };
}

function toUpdateInput(draft: PlanDraft): UpdatePlanInput {
  return UpdatePlanSchema.parse({
    name: draft.name,
    monthlyPriceCents: Math.round(Number(draft.monthlyPriceEuros) * 100),
    maxWorkers: Number(draft.maxWorkers),
    maxActiveChantiers: Number(draft.maxActiveChantiers),
    maxPatrons: Number(draft.maxPatrons),
    maxComptables: Number(draft.maxComptables),
    maxConducteurs: Number(draft.maxConducteurs),
    monthlyAiAnalysisLimit: Number(draft.monthlyAiAnalysisLimit),
    isSellable: draft.isSellable,
  });
}

export function PlanCatalogPage() {
  const queryClient = useQueryClient();
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const catalog = useQuery({
    queryKey: ['plan-catalog'],
    queryFn: plansService.listCatalog,
  });
  const updatePlan = useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdatePlanInput }) =>
      plansService.update(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['plan-catalog'] }),
        queryClient.invalidateQueries({ queryKey: ['plans'] }),
        queryClient.invalidateQueries({ queryKey: ['companies'] }),
      ]);
      setEditingPlanId(null);
      setDraft(null);
      setFormError(null);
    },
  });

  function startEditing(plan: SubscriptionPlan) {
    const nextDraft = toDraft(plan);
    if (!nextDraft) return;
    updatePlan.reset();
    setFormError(null);
    setEditingPlanId(plan.id);
    setDraft(nextDraft);
  }

  function cancelEditing() {
    setEditingPlanId(null);
    setDraft(null);
    setFormError(null);
    updatePlan.reset();
  }

  function updateTextField(
    field: Exclude<keyof PlanDraft, 'isSellable'>,
    value: string,
  ) {
    setDraft((current) =>
      current ? { ...current, [field]: value } : current,
    );
  }

  function savePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || !editingPlanId) return;
    try {
      const input = toUpdateInput(draft);
      setFormError(null);
      updatePlan.mutate({ id: editingPlanId, input });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Vérifiez les valeurs saisies.',
      );
    }
  }

  return (
    <div className="page-stack">
      <header className="page-heading">
        <div>
          <span className="eyebrow">OFFRES COMMERCIALES</span>
          <h1>Forfaits</h1>
          <p>
            Consultez le catalogue et ajustez les prix et capacités appliqués
            aux entreprises.
          </p>
        </div>
      </header>

      {catalog.isPending ? (
        <section className="panel table-state">Chargement des forfaits…</section>
      ) : catalog.isError ? (
        <section className="panel table-state table-error" role="alert">
          Impossible de charger le catalogue : {catalog.error.message}
        </section>
      ) : (
        <section className="plan-catalog-grid" aria-label="Catalogue des forfaits">
          {catalog.data.map((plan) => {
            const isHistorical = plan.id === 'HISTORIQUE';
            const isEditing = editingPlanId === plan.id && draft !== null;
            return (
              <article
                className={`plan-card${isEditing ? ' plan-card-editing' : ''}`}
                key={plan.id}
              >
                <div className="plan-card-heading">
                  <span className="plan-card-icon"><Package size={19} /></span>
                  <span className={`plan-status${plan.isSellable ? ' plan-status-active' : ''}`}>
                    {isHistorical
                      ? 'Hors catalogue'
                      : plan.isSellable
                        ? 'Commercialisé'
                        : 'Non commercialisé'}
                  </span>
                </div>
                <h2>{plan.name}</h2>
                <p className="plan-card-price">
                  {formatPrice(plan.monthlyPriceCents)}
                  {plan.monthlyPriceCents !== null ? <small> HT / mois</small> : null}
                </p>

                <div className="plan-spec-grid">
                  {planFeatures.map(({ key, label }) => (
                    <div className="plan-spec" key={key}>
                      <span>{label}</span>
                      <strong>
                        {key === 'monthlyAiAnalysisLimit' ? (
                          <><Sparkles size={13} /> {formatLimit(plan[key])}</>
                        ) : formatLimit(plan[key])}
                      </strong>
                    </div>
                  ))}
                </div>

                {isHistorical ? (
                  <p className="plan-legacy-note">
                    Forfait de transition conservé pour les anciennes entreprises.
                  </p>
                ) : (
                  <button
                    className="button button-secondary plan-edit-button"
                    type="button"
                    aria-label={`Modifier ${plan.name}`}
                    onClick={() => startEditing(plan)}
                  >
                    <Pencil size={14} /> Modifier le forfait
                  </button>
                )}
              </article>
            );
          })}
        </section>
      )}

      {draft ? (
        <form className="panel plan-editor" onSubmit={savePlan}>
          <div className="plan-editor-heading">
            <div>
              <span className="eyebrow">CONFIGURATION</span>
              <h2>Modifier {catalog.data?.find((plan) => plan.id === editingPlanId)?.name}</h2>
              <p>Les nouveaux plafonds sont appliqués par l’API dès leur enregistrement.</p>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="Fermer l’édition"
              onClick={cancelEditing}
            >
              <X size={17} />
            </button>
          </div>

          <div className="plan-editor-grid">
            <label className="field plan-name-field">
              Nom du forfait
              <input
                required
                minLength={2}
                maxLength={80}
                value={draft.name}
                onChange={(event) => updateTextField('name', event.target.value)}
              />
            </label>
            <label className="field">
              Prix mensuel HT (€)
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={draft.monthlyPriceEuros}
                onChange={(event) => updateTextField('monthlyPriceEuros', event.target.value)}
              />
            </label>
            <label className="field">
              Ouvriers maximum
              <input
                required
                type="number"
                min="1"
                step="1"
                value={draft.maxWorkers}
                onChange={(event) => updateTextField('maxWorkers', event.target.value)}
              />
            </label>
            <label className="field">
              Chantiers actifs maximum
              <input
                required
                type="number"
                min="1"
                step="1"
                value={draft.maxActiveChantiers}
                onChange={(event) => updateTextField('maxActiveChantiers', event.target.value)}
              />
            </label>
            <label className="field">
              Patrons maximum
              <input
                required
                type="number"
                min="1"
                step="1"
                value={draft.maxPatrons}
                onChange={(event) => updateTextField('maxPatrons', event.target.value)}
              />
            </label>
            <label className="field">
              Comptables maximum
              <input
                required
                type="number"
                min="1"
                step="1"
                value={draft.maxComptables}
                onChange={(event) => updateTextField('maxComptables', event.target.value)}
              />
            </label>
            <label className="field">
              Conducteurs maximum
              <input
                required
                type="number"
                min="1"
                step="1"
                value={draft.maxConducteurs}
                onChange={(event) => updateTextField('maxConducteurs', event.target.value)}
              />
            </label>
            <label className="field">
              Analyses IA par mois
              <input
                required
                type="number"
                min="0"
                step="1"
                value={draft.monthlyAiAnalysisLimit}
                onChange={(event) =>
                  updateTextField('monthlyAiAnalysisLimit', event.target.value)
                }
              />
            </label>
          </div>

          <div className="plan-sellable-toggle">
            <input
              id="plan-sellable-checkbox"
              type="checkbox"
              checked={draft.isSellable}
              aria-describedby="plan-sellable-description"
              onChange={(event) =>
                setDraft((current) =>
                  current ? { ...current, isSellable: event.target.checked } : current,
                )
              }
            />
            <span>
              <label htmlFor="plan-sellable-checkbox">Forfait commercialisé</label>
              <small id="plan-sellable-description">
                Un forfait désactivé ne sera plus proposé pour les nouvelles entreprises.
              </small>
            </span>
          </div>

          {formError || updatePlan.isError ? (
            <p className="field-error plan-form-error" role="alert">
              {formError ?? updatePlan.error?.message ?? 'La modification a échoué.'}
            </p>
          ) : null}

          <div className="plan-editor-actions">
            <button
              className="button button-secondary"
              type="button"
              onClick={cancelEditing}
              disabled={updatePlan.isPending}
            >
              Annuler
            </button>
            <button
              className="button button-primary"
              type="submit"
              disabled={updatePlan.isPending}
            >
              {updatePlan.isPending ? <Check size={15} /> : <Save size={15} />}
              {updatePlan.isPending ? 'Enregistrement…' : 'Enregistrer le forfait'}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
