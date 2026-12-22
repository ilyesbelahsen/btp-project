import { ConfigService } from '@nestjs/config';
import { DocumentImportDraft } from './document-import.schemas';
import { DocumentImportService } from './document-import.service';
import { DocumentImportStorage } from './document-import.storage';
import { DocumentAiUsageService } from './document-ai-usage.service';
import { OpenAiDocumentAnalyzer } from './openai-document-analyzer.service';
import { PrismaService } from '../prisma/prisma.service';
import { ChantierService } from '../chantier/chantier.service';
import { TacheChantierService } from '../tache-chantier/tache-chantier.service';
import { DepenseService } from '../depense/depense.service';

type BatchReservation = {
  id: string;
  companyId: string;
  createdById: string;
  context: 'CREATION_CHANTIER';
  fileName: string;
  contentType: string;
  status: 'EN_COURS';
  expiresAt: Date;
  batchParentId?: string;
};

const draft: Extract<DocumentImportDraft, { context: 'CREATION_CHANTIER' }> = {
  context: 'CREATION_CHANTIER',
  chantier: {
    name: { state: 'ABSENT', value: null },
    address: { state: 'ABSENT', value: null },
    client: { state: 'ABSENT', value: null },
    budgetMainOeuvre: { state: 'ABSENT', value: null },
    budgetMateriaux: { state: 'ABSENT', value: null },
    prixVenteHT: { state: 'ABSENT', value: null },
    coefficient: { state: 'ABSENT', value: null },
    zoneCategorie: { state: 'ABSENT', value: null },
    startDate: { state: 'ABSENT', value: null },
    endDate: { state: 'ABSENT', value: null },
  },
  taches: [],
};

describe('DocumentImportService batch imports', () => {
  it('analyzes each file, reconciles the drafts and returns one parent import', async () => {
    const now = new Date();
    const validatedDocuments = new Map([
      [
        'devis-a.pdf',
        {
          buffer: Buffer.from('a'),
          contentType: 'application/pdf' as const,
          fileName: 'devis-a.pdf',
        },
      ],
      [
        'devis-b.pdf',
        {
          buffer: Buffer.from('b'),
          contentType: 'application/pdf' as const,
          fileName: 'devis-b.pdf',
        },
      ],
    ]);
    const storage = {
      validateFile: jest.fn((file: Express.Multer.File) => {
        const document = validatedDocuments.get(file.originalname);
        if (!document) throw new Error('Unexpected test file');
        return document;
      }),
      upload: jest
        .fn()
        .mockResolvedValueOnce('object-a')
        .mockResolvedValueOnce('object-b'),
      download: jest.fn().mockResolvedValue(Buffer.from('document')),
      delete: jest.fn().mockResolvedValue(undefined),
    };
    const aiUsage = {
      reserveImports: jest.fn((reservations: BatchReservation[]) =>
        Promise.resolve(
          reservations.map((reservation) => ({
            ...reservation,
            objectKey: null,
            draft: null,
            errorCode: null,
            confirmedEntityId: null,
            createdAt: now,
          })),
        ),
      ),
      markRequestStarted: jest.fn().mockResolvedValue(undefined),
      markAnalysisCompleted: jest.fn().mockResolvedValue(undefined),
      finishWithoutUsage: jest.fn().mockResolvedValue(false),
    };
    const analyzer = {
      analyze: jest.fn(
        async (
          _id: string,
          _fileName: string,
          _contentType: string,
          _buffer: Buffer,
          _context: string,
          callbacks: {
            onRequestStarted: () => Promise<void>;
            onAnalysisCompleted: () => Promise<void>;
          },
        ) => {
          await callbacks.onRequestStarted();
          await callbacks.onAnalysisCompleted();
          return draft;
        },
      ),
      reconcileCreationDrafts: jest.fn(
        (
          _id: string,
          documents: Array<{
            id: string;
            fileName: string;
            contentType: string;
            draft: Extract<
              DocumentImportDraft,
              { context: 'CREATION_CHANTIER' }
            >;
          }>,
        ) =>
          Promise.resolve({
            ...draft,
            reconciliation: {
              documents: documents.map(({ id, fileName, contentType }) => ({
                id,
                fileName,
                contentType,
              })),
              taskReviews: [],
              notes: [],
            },
          }),
      ),
    };
    const prisma = {
      documentImport: {
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
    };
    const service = new DocumentImportService(
      prisma as unknown as PrismaService,
      {
        get: jest.fn().mockReturnValue('test-model'),
      } as unknown as ConfigService,
      storage as unknown as DocumentImportStorage,
      analyzer as unknown as OpenAiDocumentAnalyzer,
      aiUsage as unknown as DocumentAiUsageService,
      {} as ChantierService,
      {} as TacheChantierService,
      {} as DepenseService,
    );
    const files = ['devis-a.pdf', 'devis-b.pdf'].map((originalname) => ({
      originalname,
      buffer: Buffer.from('pdf'),
      size: 3,
      mimetype: 'application/pdf',
    })) as Express.Multer.File[];

    const result = await service.createBatch(
      { id: 'user-id', companyId: 'company-id', role: 'PATRON' },
      files,
    );

    const reservations = aiUsage.reserveImports.mock.calls[0]?.[0] ?? [];
    expect(reservations).toHaveLength(2);
    expect(reservations?.[0]?.fileName).toBe('devis-a.pdf');
    expect(reservations[1]).toMatchObject({
      fileName: 'devis-b.pdf',
      batchParentId: reservations[0]?.id,
    });
    expect(analyzer.analyze).toHaveBeenCalledTimes(2);
    expect(analyzer.reconcileCreationDrafts).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      context: 'CREATION_CHANTIER',
      status: 'A_VERIFIER',
      draft: {
        reconciliation: {
          documents: [{ fileName: 'devis-a.pdf' }, { fileName: 'devis-b.pdf' }],
        },
      },
    });
    expect(storage.delete).toHaveBeenCalledTimes(2);
  });

  it('rejects a one-file batch before reserving quota', async () => {
    const aiUsage = { reserveImports: jest.fn() };
    const service = new DocumentImportService(
      {} as PrismaService,
      {} as ConfigService,
      {} as DocumentImportStorage,
      {} as OpenAiDocumentAnalyzer,
      aiUsage as unknown as DocumentAiUsageService,
      {} as ChantierService,
      {} as TacheChantierService,
      {} as DepenseService,
    );

    await expect(
      service.createBatch(
        { id: 'user-id', companyId: 'company-id', role: 'PATRON' },
        [{} as Express.Multer.File],
      ),
    ).rejects.toMatchObject({ status: 400 });
    expect(aiUsage.reserveImports).not.toHaveBeenCalled();
  });
});
