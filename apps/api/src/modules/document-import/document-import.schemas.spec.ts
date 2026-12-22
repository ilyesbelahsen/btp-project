import {
  parseDocumentImportDraft,
  parseDocumentReconciliationResult,
} from './document-import.schemas';

const field = (value: unknown, state = 'TROUVE') => ({ state, value });

function expenseDraft(
  amount: unknown,
  amountType: unknown,
): Record<string, unknown> {
  return {
    context: 'DEPENSE',
    depense: {
      date: field('2026-11-03'),
      montantHT: amount,
      montantType: amountType,
      description: field('Livraison de matériaux'),
      fournisseur: field('Matériaux Exemple'),
      categorie: field('MATERIEL'),
    },
  };
}

function chantierDraft() {
  const missing = () => field(null, 'ABSENT');
  return {
    context: 'CREATION_CHANTIER',
    chantier: {
      name: missing(),
      address: missing(),
      client: missing(),
      budgetMainOeuvre: missing(),
      budgetMateriaux: missing(),
      prixVenteHT: missing(),
      coefficient: missing(),
      zoneCategorie: missing(),
      startDate: missing(),
      endDate: missing(),
    },
    taches: [
      {
        libelle: field('Terrassement'),
        prixVenduHT: field(120),
        budgetMainOeuvre: missing(),
        budgetMateriaux: missing(),
      },
    ],
  };
}

describe('parseDocumentImportDraft', () => {
  it('keeps TTC-only amounts out of the HT draft field', () => {
    const parsed = parseDocumentImportDraft(
      expenseDraft(field(null, 'ABSENT'), field('TTC')),
      'DEPENSE',
    );

    expect(parsed).toMatchObject({
      context: 'DEPENSE',
      depense: {
        montantHT: { state: 'ABSENT', value: null },
        montantType: { state: 'TROUVE', value: 'TTC' },
      },
    });
  });

  describe('parseDocumentReconciliationResult', () => {
    const documents = [
      {
        id: 'doc-1',
        fileName: 'devis-initial.pdf',
        contentType: 'application/pdf',
      },
      {
        id: 'doc-2',
        fileName: 'devis-detail.xlsx',
        contentType:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    ];

    it('keeps source documents and cross-document review metadata with the merged draft', () => {
      const parsed = parseDocumentReconciliationResult(
        {
          draft: chantierDraft(),
          taskReviews: [
            {
              taskIndex: 0,
              sourceDocumentIds: ['doc-1', 'doc-2'],
              status: 'FUSIONNE',
              note: null,
            },
          ],
          notes: [
            {
              type: 'CONTRADICTION',
              message: 'Les montants des deux devis diffèrent.',
              sourceDocumentIds: ['doc-1', 'doc-2'],
            },
          ],
        },
        documents,
      );

      expect(parsed.reconciliation).toEqual({
        documents,
        taskReviews: [
          {
            taskIndex: 0,
            sourceDocumentIds: ['doc-1', 'doc-2'],
            status: 'FUSIONNE',
            note: null,
          },
        ],
        notes: [
          {
            type: 'CONTRADICTION',
            message: 'Les montants des deux devis diffèrent.',
            sourceDocumentIds: ['doc-1', 'doc-2'],
          },
        ],
      });
    });

    it('rejects source references that do not belong to the batch', () => {
      expect(() =>
        parseDocumentReconciliationResult(
          {
            draft: chantierDraft(),
            taskReviews: [
              {
                taskIndex: 0,
                sourceDocumentIds: ['other-document'],
                status: 'UNIQUE',
                note: null,
              },
            ],
            notes: [],
          },
          documents,
        ),
      ).toThrow('Source de rapprochement inconnue');
    });
  });

  it('marks a TTC amount supplied as HT as ambiguous and clears the unsafe value', () => {
    const parsed = parseDocumentImportDraft(
      expenseDraft(field(120), field('TTC')),
      'DEPENSE',
    );

    expect(parsed).toMatchObject({
      depense: {
        montantHT: { state: 'AMBIGU', value: null },
        montantType: { state: 'TROUVE', value: 'TTC' },
      },
    });
  });

  it('rejects additional model output fields', () => {
    const response = expenseDraft(field(100), field('HT'));
    response.extra = 'unexpected';

    expect(() => parseDocumentImportDraft(response, 'DEPENSE')).toThrow(
      'Réponse structurée invalide',
    );
  });

  it('marks contradictory field states as ambiguous instead of rejecting the whole draft', () => {
    const parsed = parseDocumentImportDraft(
      expenseDraft(field(100, 'ABSENT'), field('HT')),
      'DEPENSE',
    );

    expect(parsed).toMatchObject({
      depense: {
        montantHT: { state: 'AMBIGU', value: 100 },
      },
    });
  });

  it('marks a found field with no value as ambiguous', () => {
    const parsed = parseDocumentImportDraft(
      expenseDraft(field(null), field('HT')),
      'DEPENSE',
    );

    expect(parsed).toMatchObject({
      depense: {
        montantHT: { state: 'AMBIGU', value: null },
      },
    });
  });
});
