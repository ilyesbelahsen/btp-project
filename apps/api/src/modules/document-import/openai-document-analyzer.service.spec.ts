import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import type { DocumentImportDraft } from './document-import.schemas';
import { OpenAiDocumentAnalyzer } from './openai-document-analyzer.service';

function completedResponse(value: unknown) {
  return new Response(
    JSON.stringify({
      status: 'completed',
      output: [
        {
          type: 'message',
          content: [{ type: 'output_text', text: JSON.stringify(value) }],
        },
      ],
    }),
    { status: 200 },
  );
}

function emptyChantierDraft(): Extract<
  DocumentImportDraft,
  { context: 'CREATION_CHANTIER' }
> {
  const missing = () => ({ state: 'ABSENT' as const, value: null });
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
        libelle: { state: 'TROUVE', value: 'Terrassement' },
        prixVenduHT: { state: 'TROUVE', value: 120 },
        budgetMainOeuvre: missing(),
        budgetMateriaux: missing(),
      },
    ],
  };
}

describe('OpenAiDocumentAnalyzer', () => {
  const config = new ConfigService({
    OPENAI_API_KEY: 'test-key',
    OPENAI_MODEL: 'fallback-model',
    OPENAI_DOCUMENT_MAPPING_MODEL: 'mapping-model',
    OPENAI_TIMEOUT_MS: '1000',
  });
  let fetchSpy: jest.SpyInstance<
    ReturnType<typeof fetch>,
    Parameters<typeof fetch>
  >;

  beforeEach(() => {
    fetchSpy = jest.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it('uses strict structured output, disables response storage, and deletes the provider file', async () => {
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'file_temp_1' }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        completedResponse({
          context: 'TACHES',
          taches: [
            {
              libelle: { state: 'TROUVE', value: 'Terrassement' },
              prixVenduHT: { state: 'TROUVE', value: 100 },
              budgetMainOeuvre: { state: 'ABSENT', value: null },
              budgetMateriaux: { state: 'ABSENT', value: null },
            },
          ],
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true }), { status: 200 }),
      );

    const analyzer = new OpenAiDocumentAnalyzer(config);
    const callbacks = {
      onRequestStarted: jest.fn().mockResolvedValue(undefined),
      onAnalysisCompleted: jest.fn().mockResolvedValue(undefined),
      onNoCharge: jest.fn().mockResolvedValue(undefined),
    };
    await expect(
      analyzer.analyze(
        'import-id',
        'devis.pdf',
        'application/pdf',
        Buffer.from('%PDF-1.7'),
        'TACHES',
        callbacks,
      ),
    ).resolves.toMatchObject({
      context: 'TACHES',
      taches: [{ prixVenduHT: { state: 'TROUVE', value: 100 } }],
    });
    expect(callbacks.onAnalysisCompleted).toHaveBeenCalled();

    const requestBody = fetchSpy.mock.calls[1]?.[1]?.body;
    expect(typeof requestBody).toBe('string');
    expect(requestBody).toContain('"store":false');
    expect(requestBody).toContain('"tools":[]');
    expect(requestBody).toContain('"model":"mapping-model"');
    expect(requestBody).toContain('"detail":"high"');
    expect(requestBody).toContain('"name":"document_import_taches"');
    expect(requestBody).toContain('montant de la colonne de prix vendu HT');
    expect(requestBody).toContain('titre ou l’intitulé court');
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    expect(fetchSpy.mock.calls[2]?.[1]?.method).toBe('DELETE');
  });

  it('keeps Excel imports to one structured extraction request', async () => {
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'file_temp_xlsx' }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        completedResponse({ context: 'TACHES', taches: [] }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true }), { status: 200 }),
      );

    const analyzer = new OpenAiDocumentAnalyzer(config);
    const callbacks = {
      onRequestStarted: jest.fn().mockResolvedValue(undefined),
      onAnalysisCompleted: jest.fn().mockResolvedValue(undefined),
      onNoCharge: jest.fn().mockResolvedValue(undefined),
    };
    await expect(
      analyzer.analyze(
        'import-id',
        'devis.xlsx',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        Buffer.from('xlsx'),
        'TACHES',
        callbacks,
      ),
    ).resolves.toEqual({ context: 'TACHES', taches: [] });
    expect(fetchSpy).toHaveBeenCalledTimes(3);
    const requestBody = fetchSpy.mock.calls[1]?.[1]?.body;
    expect(requestBody).not.toContain('"detail":"high"');
    expect(requestBody).toContain('"model":"mapping-model"');
  });

  it('reconciles extracted chantier drafts and retains source and duplicate metadata', async () => {
    fetchSpy.mockResolvedValueOnce(
      completedResponse({
        draft: emptyChantierDraft(),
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
            message: 'Deux montants différents sont indiqués.',
            sourceDocumentIds: ['doc-1', 'doc-2'],
          },
        ],
      }),
    );

    const reconciledDraft = await new OpenAiDocumentAnalyzer(
      config,
    ).reconcileCreationDrafts('batch-import', [
      {
        id: 'doc-1',
        fileName: 'devis-a.pdf',
        contentType: 'application/pdf',
        draft: emptyChantierDraft(),
      },
      {
        id: 'doc-2',
        fileName: 'devis-b.xlsx',
        contentType:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        draft: emptyChantierDraft(),
      },
    ]);

    expect(reconciledDraft.reconciliation).toMatchObject({
      documents: [
        { id: 'doc-1', fileName: 'devis-a.pdf' },
        { id: 'doc-2', fileName: 'devis-b.xlsx' },
      ],
      taskReviews: [{ status: 'FUSIONNE', sourceDocumentIds: ['doc-1', 'doc-2'] }],
      notes: [{ type: 'CONTRADICTION' }],
    });
    const requestBody = JSON.parse(
      String(fetchSpy.mock.calls[0]?.[1]?.body),
    ) as {
      input: Array<{ role: string; content: string }>;
      text: { format: { schema: unknown } };
    };
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(requestBody.input[0]?.content).toContain(
      'Ne fusionne jamais deux lignes provenant du même document.',
    );
    expect(requestBody.input[1]?.content).toContain('"doc-1"');
    expect(requestBody.input[1]?.content).toContain('"doc-2"');
    expect(JSON.stringify(requestBody.text.format.schema)).toContain('"doc-1"');
    expect(JSON.stringify(requestBody.text.format.schema)).toContain('"doc-2"');
  });

  it('surfaces provider refusals and still deletes the uploaded temporary file', async () => {
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'file_temp_2' }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'completed',
            output: [
              {
                type: 'message',
                content: [{ type: 'refusal', refusal: 'refused' }],
              },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true }), { status: 200 }),
      );

    const analyzer = new OpenAiDocumentAnalyzer(config);
    const callbacks = {
      onRequestStarted: jest.fn().mockResolvedValue(undefined),
      onAnalysisCompleted: jest.fn().mockResolvedValue(undefined),
      onNoCharge: jest.fn().mockResolvedValue(undefined),
    };
    await expect(
      analyzer.analyze(
        'import-id',
        'devis.pdf',
        'application/pdf',
        Buffer.from('%PDF-1.7'),
        'TACHES',
        callbacks,
      ),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(callbacks.onAnalysisCompleted).not.toHaveBeenCalled();
    expect(fetchSpy.mock.calls[2]?.[1]?.method).toBe('DELETE');
  });

  it('retries one transient provider server error', async () => {
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'file_temp_3' }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { type: 'server_error' } }), {
          status: 500,
          headers: { 'x-request-id': 'req_test_123' },
        }),
      )
      .mockResolvedValueOnce(
        completedResponse({ context: 'TACHES', taches: [] }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true }), { status: 200 }),
      );

    const analyzer = new OpenAiDocumentAnalyzer(config);
    const callbacks = {
      onRequestStarted: jest.fn().mockResolvedValue(undefined),
      onAnalysisCompleted: jest.fn().mockResolvedValue(undefined),
      onNoCharge: jest.fn().mockResolvedValue(undefined),
    };
    await expect(
      analyzer.analyze(
        'import-id',
        'devis.pdf',
        'application/pdf',
        Buffer.from('%PDF-1.7'),
        'TACHES',
        callbacks,
      ),
    ).resolves.toEqual({ context: 'TACHES', taches: [] });
    expect(fetchSpy).toHaveBeenCalledTimes(4);
    expect(callbacks.onRequestStarted).toHaveBeenCalledTimes(1);
    expect(callbacks.onAnalysisCompleted).toHaveBeenCalledTimes(1);
  });

  it('releases the monthly reservation when a PDF request is rejected without charge', async () => {
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'file_temp_4' }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: { type: 'invalid_request_error' } }),
          { status: 400 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true }), { status: 200 }),
      );

    const analyzer = new OpenAiDocumentAnalyzer(config);
    const callbacks = {
      onRequestStarted: jest.fn().mockResolvedValue(undefined),
      onAnalysisCompleted: jest.fn().mockResolvedValue(undefined),
      onNoCharge: jest.fn().mockResolvedValue(undefined),
    };
    await expect(
      analyzer.analyze(
        'import-id',
        'devis.pdf',
        'application/pdf',
        Buffer.from('%PDF-1.7'),
        'TACHES',
        callbacks,
      ),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(callbacks.onNoCharge).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[2]?.[1]?.method).toBe('DELETE');
  });

  it('surfaces a clear timeout message and deletes the uploaded PDF', async () => {
    fetchSpy
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: 'file_temp_timeout' }), {
          status: 200,
        }),
      )
      .mockRejectedValueOnce(
        new DOMException('The operation timed out', 'TimeoutError'),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ deleted: true }), { status: 200 }),
      );

    const analyzer = new OpenAiDocumentAnalyzer(config);
    const callbacks = {
      onRequestStarted: jest.fn().mockResolvedValue(undefined),
      onAnalysisCompleted: jest.fn().mockResolvedValue(undefined),
      onNoCharge: jest.fn().mockResolvedValue(undefined),
    };
    await expect(
      analyzer.analyze(
        'import-id',
        'devis.pdf',
        'application/pdf',
        Buffer.from('%PDF-1.7'),
        'TACHES',
        callbacks,
      ),
    ).rejects.toThrow('a dépassé le délai autorisé');
    expect(fetchSpy.mock.calls[2]?.[1]?.method).toBe('DELETE');
  });
});
