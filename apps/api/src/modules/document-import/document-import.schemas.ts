export type DraftState = 'TROUVE' | 'AMBIGU' | 'ABSENT';
export type DraftField<T> = { state: DraftState; value: T | null };
export type DraftTask = {
  libelle: DraftField<string>;
  prixVenduHT: DraftField<number>;
  budgetMainOeuvre: DraftField<number>;
  budgetMateriaux: DraftField<number>;
};

export type ReconciliationDocument = {
  id: string;
  fileName: string;
  contentType: string;
};

type ReconciliationTaskReview = {
  taskIndex: number;
  sourceDocumentIds: string[];
  status: 'UNIQUE' | 'FUSIONNE' | 'DOUBLON_POTENTIEL';
  note: string | null;
};

type ReconciliationNote = {
  type: 'CONTRADICTION' | 'DOUBLON_POTENTIEL';
  message: string;
  sourceDocumentIds: string[];
};

type ReconciliationMetadata = {
  documents: ReconciliationDocument[];
  taskReviews: ReconciliationTaskReview[];
  notes: ReconciliationNote[];
};

type ChantierDraft = {
  context: 'CREATION_CHANTIER';
  chantier: {
    name: DraftField<string>;
    address: DraftField<string>;
    client: DraftField<string>;
    budgetMainOeuvre: DraftField<number>;
    budgetMateriaux: DraftField<number>;
    prixVenteHT: DraftField<number>;
    coefficient: DraftField<number>;
    zoneCategorie: DraftField<number>;
    startDate: DraftField<string>;
    endDate: DraftField<string>;
  };
  taches: DraftTask[];
  reconciliation?: ReconciliationMetadata;
};

type TachesDraft = {
  context: 'TACHES';
  taches: DraftTask[];
};

type DepenseDraft = {
  context: 'DEPENSE';
  depense: {
    date: DraftField<string>;
    montantHT: DraftField<number>;
    montantType: DraftField<'HT' | 'TTC' | 'INCONNU'>;
    description: DraftField<string>;
    fournisseur: DraftField<string>;
    categorie: DraftField<'MATERIEL' | 'SOUS_TRAITANCE'>;
  };
};

export type DocumentImportDraft = ChantierDraft | TachesDraft | DepenseDraft;

const fieldSchema = (
  valueType: string,
  valueEnum?: string[],
  format?: string,
) => ({
  type: 'object',
  additionalProperties: false,
  properties: {
    state: { type: 'string', enum: ['TROUVE', 'AMBIGU', 'ABSENT'] },
    value: {
      type: [valueType, 'null'],
      ...(valueEnum ? { enum: [...valueEnum, null] } : {}),
      ...(format ? { format } : {}),
    },
  },
  required: ['state', 'value'],
});

const taskSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    libelle: fieldSchema('string'),
    prixVenduHT: fieldSchema('number'),
    budgetMainOeuvre: fieldSchema('number'),
    budgetMateriaux: fieldSchema('number'),
  },
  required: ['libelle', 'prixVenduHT', 'budgetMainOeuvre', 'budgetMateriaux'],
};

const rootSchema = (
  context: string,
  properties: Record<string, unknown>,
  required: string[],
) => ({
  type: 'object',
  additionalProperties: false,
  properties: {
    context: { type: 'string', enum: [context] },
    ...properties,
  },
  required: ['context', ...required],
});

export function getDocumentDraftJsonSchema(
  context: DocumentImportDraft['context'],
) {
  if (context === 'CREATION_CHANTIER') {
    return rootSchema(
      context,
      {
        chantier: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: fieldSchema('string'),
            address: fieldSchema('string'),
            client: fieldSchema('string'),
            budgetMainOeuvre: fieldSchema('number'),
            budgetMateriaux: fieldSchema('number'),
            prixVenteHT: fieldSchema('number'),
            coefficient: fieldSchema('number'),
            zoneCategorie: fieldSchema('number'),
            startDate: fieldSchema('string', undefined, 'date'),
            endDate: fieldSchema('string', undefined, 'date'),
          },
          required: [
            'name',
            'address',
            'client',
            'budgetMainOeuvre',
            'budgetMateriaux',
            'prixVenteHT',
            'coefficient',
            'zoneCategorie',
            'startDate',
            'endDate',
          ],
        },
        taches: { type: 'array', items: taskSchema },
      },
      ['chantier', 'taches'],
    );
  }

  if (context === 'TACHES') {
    return rootSchema(
      context,
      { taches: { type: 'array', items: taskSchema } },
      ['taches'],
    );
  }

  return rootSchema(
    context,
    {
      depense: {
        type: 'object',
        additionalProperties: false,
        properties: {
          date: fieldSchema('string', undefined, 'date'),
          montantHT: fieldSchema('number'),
          montantType: fieldSchema('string', ['HT', 'TTC', 'INCONNU']),
          description: fieldSchema('string'),
          fournisseur: fieldSchema('string'),
          categorie: fieldSchema('string', ['MATERIEL', 'SOUS_TRAITANCE']),
        },
        required: [
          'date',
          'montantHT',
          'montantType',
          'description',
          'fournisseur',
          'categorie',
        ],
      },
    },
    ['depense'],
  );
}

export function getDocumentReconciliationJsonSchema(documentIds: string[]) {
  const documentIdSchema = {
    type: 'array',
    items: { type: 'string', enum: documentIds },
  };
  const reviewNoteSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      type: {
        type: 'string',
        enum: ['CONTRADICTION', 'DOUBLON_POTENTIEL'],
      },
      message: { type: 'string' },
      sourceDocumentIds: documentIdSchema,
    },
    required: ['type', 'message', 'sourceDocumentIds'],
  };
  const taskReviewSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
      taskIndex: { type: 'integer' },
      sourceDocumentIds: documentIdSchema,
      status: {
        type: 'string',
        enum: ['UNIQUE', 'FUSIONNE', 'DOUBLON_POTENTIEL'],
      },
      note: { type: ['string', 'null'] },
    },
    required: ['taskIndex', 'sourceDocumentIds', 'status', 'note'],
  };

  return {
    type: 'object',
    additionalProperties: false,
    properties: {
      draft: getDocumentDraftJsonSchema('CREATION_CHANTIER'),
      taskReviews: { type: 'array', items: taskReviewSchema },
      notes: { type: 'array', items: reviewNoteSchema },
    },
    required: ['draft', 'taskReviews', 'notes'],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertKeys(value: Record<string, unknown>, expected: string[]) {
  if (
    Object.keys(value).length !== expected.length ||
    expected.some((key) => !(key in value))
  ) {
    throw new Error('Réponse structurée invalide');
  }
}

function isReconciliationTaskStatus(
  value: unknown,
): value is ReconciliationTaskReview['status'] {
  return (
    value === 'UNIQUE' || value === 'FUSIONNE' || value === 'DOUBLON_POTENTIEL'
  );
}

function isReconciliationNoteType(
  value: unknown,
): value is ReconciliationNote['type'] {
  return value === 'CONTRADICTION' || value === 'DOUBLON_POTENTIEL';
}

function parseField<T>(
  input: unknown,
  type: 'string' | 'number' | 'enum',
  enumValues?: string[],
): DraftField<T> {
  if (!isRecord(input)) throw new Error('Champ extrait invalide');
  assertKeys(input, ['state', 'value']);
  const { state, value } = input;
  if (!['TROUVE', 'AMBIGU', 'ABSENT'].includes(String(state))) {
    throw new Error('État de champ invalide');
  }
  const validValue =
    value === null ||
    (type === 'string' &&
      typeof value === 'string' &&
      value.trim().length > 0) ||
    (type === 'number' &&
      typeof value === 'number' &&
      Number.isFinite(value) &&
      value >= 0) ||
    (type === 'enum' &&
      typeof value === 'string' &&
      enumValues?.includes(value));
  if (!validValue) return { state: 'AMBIGU', value: null };
  if (
    (state === 'ABSENT' && value !== null) ||
    (state === 'TROUVE' && value === null)
  ) {
    return { state: 'AMBIGU', value: value as T | null };
  }
  return { state: state as DraftState, value: value as T | null };
}

function parseTask(input: unknown): DraftTask {
  if (!isRecord(input)) throw new Error('Tâche extraite invalide');
  assertKeys(input, [
    'libelle',
    'prixVenduHT',
    'budgetMainOeuvre',
    'budgetMateriaux',
  ]);
  return {
    libelle: parseField<string>(input.libelle, 'string'),
    prixVenduHT: parseField<number>(input.prixVenduHT, 'number'),
    budgetMainOeuvre: parseField<number>(input.budgetMainOeuvre, 'number'),
    budgetMateriaux: parseField<number>(input.budgetMateriaux, 'number'),
  };
}

function parseDateField(input: unknown): DraftField<string> {
  const field = parseField<string>(input, 'string');
  if (
    field.value !== null &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(field.value) ||
      Number.isNaN(Date.parse(`${field.value}T00:00:00Z`)) ||
      new Date(`${field.value}T00:00:00Z`).toISOString().slice(0, 10) !==
        field.value)
  ) {
    return { state: 'AMBIGU', value: null };
  }
  return field;
}

export function parseDocumentImportDraft(
  input: unknown,
  context: DocumentImportDraft['context'],
): DocumentImportDraft {
  if (!isRecord(input) || input.context !== context) {
    throw new Error('Contexte de réponse invalide');
  }

  if (context === 'CREATION_CHANTIER') {
    assertKeys(input, ['context', 'chantier', 'taches']);
    if (!isRecord(input.chantier) || !Array.isArray(input.taches)) {
      throw new Error('Brouillon de chantier invalide');
    }
    assertKeys(input.chantier, [
      'name',
      'address',
      'client',
      'budgetMainOeuvre',
      'budgetMateriaux',
      'prixVenteHT',
      'coefficient',
      'zoneCategorie',
      'startDate',
      'endDate',
    ]);
    const parsedChantier = {
      name: parseField<string>(input.chantier.name, 'string'),
      address: parseField<string>(input.chantier.address, 'string'),
      client: parseField<string>(input.chantier.client, 'string'),
      budgetMainOeuvre: parseField<number>(
        input.chantier.budgetMainOeuvre,
        'number',
      ),
      budgetMateriaux: parseField<number>(
        input.chantier.budgetMateriaux,
        'number',
      ),
      prixVenteHT: parseField<number>(input.chantier.prixVenteHT, 'number'),
      coefficient: parseField<number>(input.chantier.coefficient, 'number'),
      zoneCategorie: parseField<number>(input.chantier.zoneCategorie, 'number'),
      startDate: parseDateField(input.chantier.startDate),
      endDate: parseDateField(input.chantier.endDate),
    };
    if (
      (parsedChantier.coefficient.value !== null &&
        parsedChantier.coefficient.value <= 0) ||
      (parsedChantier.zoneCategorie.value !== null &&
        (!Number.isInteger(parsedChantier.zoneCategorie.value) ||
          parsedChantier.zoneCategorie.value < 1 ||
          parsedChantier.zoneCategorie.value > 4))
    ) {
      if (
        parsedChantier.coefficient.value !== null &&
        parsedChantier.coefficient.value <= 0
      ) {
        parsedChantier.coefficient = { state: 'AMBIGU', value: null };
      }
      if (
        parsedChantier.zoneCategorie.value !== null &&
        (!Number.isInteger(parsedChantier.zoneCategorie.value) ||
          parsedChantier.zoneCategorie.value < 1 ||
          parsedChantier.zoneCategorie.value > 4)
      ) {
        parsedChantier.zoneCategorie = { state: 'AMBIGU', value: null };
      }
    }
    return {
      context,
      chantier: parsedChantier,
      taches: input.taches.map(parseTask),
    };
  }

  if (context === 'TACHES') {
    assertKeys(input, ['context', 'taches']);
    if (!Array.isArray(input.taches)) throw new Error('Liste invalide');
    return { context, taches: input.taches.map(parseTask) };
  }

  assertKeys(input, ['context', 'depense']);
  if (!isRecord(input.depense))
    throw new Error('Brouillon de dépense invalide');
  assertKeys(input.depense, [
    'date',
    'montantHT',
    'montantType',
    'description',
    'fournisseur',
    'categorie',
  ]);
  const montantType = parseField<'HT' | 'TTC' | 'INCONNU'>(
    input.depense.montantType,
    'enum',
    ['HT', 'TTC', 'INCONNU'],
  );
  const montantHT = parseField<number>(input.depense.montantHT, 'number');
  const parsedMontantHT =
    montantType.value !== 'HT' && montantHT.value !== null
      ? { state: 'AMBIGU' as const, value: null }
      : montantHT;
  const date = parseDateField(input.depense.date);
  return {
    context,
    depense: {
      date,
      montantHT: parsedMontantHT,
      montantType,
      description: parseField<string>(input.depense.description, 'string'),
      fournisseur: parseField<string>(input.depense.fournisseur, 'string'),
      categorie: parseField<'MATERIEL' | 'SOUS_TRAITANCE'>(
        input.depense.categorie,
        'enum',
        ['MATERIEL', 'SOUS_TRAITANCE'],
      ),
    },
  };
}

export function parseDocumentReconciliationResult(
  input: unknown,
  documents: ReconciliationDocument[],
): Extract<DocumentImportDraft, { context: 'CREATION_CHANTIER' }> {
  if (!isRecord(input)) throw new Error('Résultat de rapprochement invalide');
  assertKeys(input, ['draft', 'taskReviews', 'notes']);
  const parsedDraft = parseDocumentImportDraft(
    input.draft,
    'CREATION_CHANTIER',
  );
  if (parsedDraft.context !== 'CREATION_CHANTIER') {
    throw new Error('Contexte de rapprochement invalide');
  }
  const draft = parsedDraft;
  if (!Array.isArray(input.taskReviews) || !Array.isArray(input.notes)) {
    throw new Error('Métadonnées de rapprochement invalides');
  }

  const documentIds = new Set(documents.map((document) => document.id));
  const parseDocumentIds = (value: unknown) => {
    if (!Array.isArray(value) || value.length === 0) {
      throw new Error('Source de rapprochement absente');
    }
    const ids = value.map((id) => {
      if (typeof id !== 'string' || !documentIds.has(id)) {
        throw new Error('Source de rapprochement inconnue');
      }
      return id;
    });
    return [...new Set(ids)];
  };

  const taskReviews = input.taskReviews.map((review) => {
    if (!isRecord(review)) throw new Error('Revue de tâche invalide');
    assertKeys(review, ['taskIndex', 'sourceDocumentIds', 'status', 'note']);
    const taskIndex = review.taskIndex;
    const status = review.status;
    const note = review.note;
    if (
      typeof taskIndex !== 'number' ||
      !Number.isInteger(taskIndex) ||
      taskIndex < 0 ||
      taskIndex >= draft.taches.length ||
      !isReconciliationTaskStatus(status) ||
      (note !== null && typeof note !== 'string')
    ) {
      throw new Error('Revue de tâche invalide');
    }
    const sourceDocumentIds = parseDocumentIds(review.sourceDocumentIds);
    if (
      (status === 'UNIQUE' && sourceDocumentIds.length !== 1) ||
      (status === 'FUSIONNE' && sourceDocumentIds.length < 2)
    ) {
      throw new Error('Sources de rapprochement incohérentes');
    }
    return { taskIndex, sourceDocumentIds, status, note };
  });
  if (
    new Set(taskReviews.map((review) => review.taskIndex)).size !==
    draft.taches.length
  ) {
    throw new Error('La revue de rapprochement des tâches est incomplète');
  }

  const notes = input.notes.map((note) => {
    if (!isRecord(note)) throw new Error('Note de rapprochement invalide');
    assertKeys(note, ['type', 'message', 'sourceDocumentIds']);
    if (
      !isReconciliationNoteType(note.type) ||
      typeof note.message !== 'string' ||
      note.message.trim().length === 0
    ) {
      throw new Error('Note de rapprochement invalide');
    }
    return {
      type: note.type,
      message: note.message,
      sourceDocumentIds: parseDocumentIds(note.sourceDocumentIds),
    };
  });

  return {
    ...draft,
    reconciliation: { documents, taskReviews, notes },
  };
}
