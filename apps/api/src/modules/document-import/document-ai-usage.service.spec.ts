import { PrismaService } from '../prisma/prisma.service';
import { DocumentAiUsageService } from './document-ai-usage.service';

function createUsageService(
  period: { id: string; analysesCount: number },
  aiUsageStatus = 'APPEL_EN_COURS',
  planMonthlyLimit: number | null = null,
) {
  const transaction = {
    $queryRaw: jest.fn().mockResolvedValue([]),
    company: {
      findUnique: jest.fn().mockResolvedValue({
        aiMonthlyAnalysisLimit: 30,
        plan: { monthlyAiAnalysisLimit: planMonthlyLimit },
      }),
    },
    companyAiUsagePeriod: {
      upsert: jest.fn().mockResolvedValue(period),
      findUniqueOrThrow: jest.fn().mockResolvedValue(period),
      update: jest.fn().mockResolvedValue(period),
    },
    documentImport: {
      create: jest.fn().mockResolvedValue({ id: 'import-1' }),
      findFirstOrThrow: jest.fn().mockResolvedValue({
        aiUsagePeriodId: period.id,
        aiUsageStatus,
      }),
      update: jest.fn(),
    },
  };
  const prisma = {
    $transaction: jest.fn(
      (callback: (client: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    ),
    company: {
      findUnique: jest.fn().mockResolvedValue({
        aiMonthlyAnalysisLimit: 30,
        plan: { monthlyAiAnalysisLimit: planMonthlyLimit },
      }),
    },
    companyAiUsagePeriod: {
      findUnique: jest.fn().mockResolvedValue(period),
    },
    documentImport: {
      findMany: jest.fn(),
      updateMany: jest.fn(),
    },
  } as unknown as PrismaService;

  return {
    service: new DocumentAiUsageService(prisma),
    transaction,
    prisma,
  };
}

describe('DocumentAiUsageService', () => {
  it('returns the monthly company quota and remaining analyses', async () => {
    const period = { id: 'period-1', analysesCount: 4 };
    const { service } = createUsageService(period);

    await expect(service.getCurrentUsage('company-1')).resolves.toMatchObject({
      monthlyLimit: 30,
      usedAnalyses: 4,
      remainingAnalyses: 26,
      canAnalyze: true,
    });
  });

  it('allows the 30th analysis atomically against the monthly limit', async () => {
    const { service, transaction } = createUsageService({
      id: 'period-1',
      analysesCount: 29,
    });

    await service.reserveImport({
      id: 'import-1',
      companyId: 'company-1',
      createdById: 'user-1',
      context: 'TACHES',
      fileName: 'devis.pdf',
      contentType: 'application/pdf',
      status: 'EN_COURS',
      expiresAt: new Date('2026-12-19T00:00:00.000Z'),
    });

    expect(transaction.companyAiUsagePeriod.update).toHaveBeenCalledWith({
      where: { id: 'period-1', companyId: 'company-1' },
      data: { analysesCount: { increment: 1 } },
    });
    expect(transaction.documentImport.create).toHaveBeenCalledWith({
      data: {
        id: 'import-1',
        companyId: 'company-1',
        createdById: 'user-1',
        context: 'TACHES',
        fileName: 'devis.pdf',
        contentType: 'application/pdf',
        status: 'EN_COURS',
        expiresAt: new Date('2026-12-19T00:00:00.000Z'),
        aiUsagePeriodId: 'period-1',
        aiUsageStatus: 'RESERVE',
      },
    });
  });

  it('blocks analyses after the company monthly limit is reached', async () => {
    const { service, transaction } = createUsageService({
      id: 'period-1',
      analysesCount: 30,
    });
    await expect(
      service.reserveImport({
        id: 'import-1',
        companyId: 'company-1',
        createdById: 'user-1',
        context: 'TACHES',
        fileName: 'devis.pdf',
        contentType: 'application/pdf',
        status: 'EN_COURS',
        expiresAt: new Date('2026-12-19T00:00:00.000Z'),
      }),
    ).rejects.toMatchObject({
      status: 429,
      response: {
        code: 'AI_MONTHLY_ANALYSIS_LIMIT_REACHED',
        monthlyLimit: 30,
        usedAnalyses: 30,
      },
    });
    expect(transaction.documentImport.create).not.toHaveBeenCalled();
  });

  it('uses the selected package AI quota instead of the legacy company default', async () => {
    const { service, transaction } = createUsageService(
      { id: 'period-1', analysesCount: 3 },
      'APPEL_EN_COURS',
      3,
    );

    await expect(
      service.reserveImport({
        id: 'import-1',
        companyId: 'company-1',
        createdById: 'user-1',
        context: 'CREATION_CHANTIER',
        fileName: 'devis.pdf',
        contentType: 'application/pdf',
        status: 'EN_COURS',
        expiresAt: new Date('2026-12-19T00:00:00.000Z'),
      }),
    ).rejects.toMatchObject({
      response: {
        code: 'AI_MONTHLY_ANALYSIS_LIMIT_REACHED',
        monthlyLimit: 3,
        usedAnalyses: 3,
      },
    });
    expect(transaction.documentImport.create).not.toHaveBeenCalled();
  });

  it('reserves quota for every document in a batch atomically', async () => {
    const { service, transaction } = createUsageService({
      id: 'period-1',
      analysesCount: 27,
    });
    const expiresAt = new Date('2026-12-19T00:00:00.000Z');

    await service.reserveImports([
      {
        id: 'import-1',
        companyId: 'company-1',
        createdById: 'user-1',
        context: 'CREATION_CHANTIER',
        fileName: 'devis-a.pdf',
        contentType: 'application/pdf',
        status: 'EN_COURS',
        expiresAt,
      },
      {
        id: 'import-2',
        companyId: 'company-1',
        createdById: 'user-1',
        context: 'CREATION_CHANTIER',
        fileName: 'devis-b.xlsx',
        contentType:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        status: 'EN_COURS',
        expiresAt,
        batchParentId: 'import-1',
      },
      {
        id: 'import-3',
        companyId: 'company-1',
        createdById: 'user-1',
        context: 'CREATION_CHANTIER',
        fileName: 'devis-c.pdf',
        contentType: 'application/pdf',
        status: 'EN_COURS',
        expiresAt,
        batchParentId: 'import-1',
      },
    ]);

    expect(transaction.companyAiUsagePeriod.update).toHaveBeenCalledWith({
      where: { id: 'period-1', companyId: 'company-1' },
      data: { analysesCount: { increment: 3 } },
    });
    expect(transaction.documentImport.create).toHaveBeenCalledTimes(3);
  });

  it('rejects a batch that does not fit the remaining monthly quota', async () => {
    const { service, transaction } = createUsageService({
      id: 'period-1',
      analysesCount: 29,
    });

    await expect(
      service.reserveImports([
        {
          id: 'import-1',
          companyId: 'company-1',
          createdById: 'user-1',
          context: 'CREATION_CHANTIER',
          fileName: 'devis-a.pdf',
          contentType: 'application/pdf',
          status: 'EN_COURS',
          expiresAt: new Date('2026-12-19T00:00:00.000Z'),
        },
        {
          id: 'import-2',
          companyId: 'company-1',
          createdById: 'user-1',
          context: 'CREATION_CHANTIER',
          fileName: 'devis-b.pdf',
          contentType: 'application/pdf',
          status: 'EN_COURS',
          expiresAt: new Date('2026-12-19T00:00:00.000Z'),
          batchParentId: 'import-1',
        },
      ]),
    ).rejects.toMatchObject({
      status: 429,
      response: {
        code: 'AI_MONTHLY_ANALYSIS_LIMIT_REACHED',
        monthlyLimit: 30,
        usedAnalyses: 29,
        requestedAnalyses: 2,
      },
    });
    expect(transaction.documentImport.create).not.toHaveBeenCalled();
  });

  it('marks successfully completed analyses as consumed', async () => {
    const { service, transaction } = createUsageService(
      { id: 'period-1', analysesCount: 1 },
      'APPEL_EN_COURS',
    );

    await service.markAnalysisCompleted('company-1', 'import-1');

    expect(transaction.documentImport.update).toHaveBeenCalledWith({
      where: { id: 'import-1', companyId: 'company-1' },
      data: { aiUsageStatus: 'CONSOMMEE' },
    });
  });

  it('releases the quota when the provider request was never started', async () => {
    const { service, transaction } = createUsageService(
      { id: 'period-1', analysesCount: 1 },
      'RESERVE',
    );

    await expect(
      service.finishWithoutUsage('company-1', 'import-1', false),
    ).resolves.toBe(true);

    expect(transaction.companyAiUsagePeriod.update).toHaveBeenCalledWith({
      where: { id: 'period-1', companyId: 'company-1' },
      data: { analysesCount: { decrement: 1 } },
    });
    expect(transaction.documentImport.update).toHaveBeenCalledWith({
      where: { id: 'import-1', companyId: 'company-1' },
      data: { aiUsageStatus: 'NON_FACTURE' },
    });
  });

  it('keeps the quota counted when a started request has an unknown outcome', async () => {
    const { service, transaction } = createUsageService({
      id: 'period-1',
      analysesCount: 1,
    });

    await expect(
      service.finishWithoutUsage('company-1', 'import-1', true),
    ).resolves.toBe(true);

    expect(transaction.companyAiUsagePeriod.update).not.toHaveBeenCalled();
    expect(transaction.documentImport.update).toHaveBeenCalledWith({
      where: { id: 'import-1', companyId: 'company-1' },
      data: { aiUsageStatus: 'INCERTAIN' },
    });
  });
});
