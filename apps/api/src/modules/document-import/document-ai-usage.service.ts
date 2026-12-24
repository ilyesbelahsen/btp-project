import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type UsageReservationInput = Omit<
  Prisma.DocumentImportUncheckedCreateInput,
  'aiUsagePeriodId' | 'aiUsageStatus'
>;

@Injectable()
export class DocumentAiUsageService {
  constructor(private readonly prisma: PrismaService) {}

  async reserveImport(input: UsageReservationInput) {
    const [documentImport] = await this.reserveImports([input]);
    if (!documentImport) {
      throw new Error('Document import reservation was not created');
    }
    return documentImport;
  }

  async reserveImports(inputs: UsageReservationInput[]) {
    if (inputs.length === 0) {
      throw new Error('At least one document import reservation is required');
    }
    if (inputs.some((input) => input.companyId !== inputs[0]?.companyId)) {
      throw new Error('A document import batch must belong to one company');
    }

    return this.prisma.$transaction(async (transaction) => {
      const companyId = inputs[0]?.companyId;
      if (!companyId) {
        throw new Error('Document import company is missing');
      }
      await this.lockCompany(transaction, companyId);
      const company = await transaction.company.findUnique({
        where: { id: companyId },
        select: {
          aiMonthlyAnalysisLimit: true,
          plan: { select: { monthlyAiAnalysisLimit: true } },
        },
      });
      if (!company) throw new NotFoundException('Entreprise introuvable');
      const monthlyLimit =
        company.plan.monthlyAiAnalysisLimit ?? company.aiMonthlyAnalysisLimit;

      const periodStart = getCurrentPeriodStart();
      const period = await transaction.companyAiUsagePeriod.upsert({
        where: {
          companyId_periodStart: {
            companyId,
            periodStart,
          },
        },
        create: {
          companyId,
          periodStart,
        },
        update: {},
      });
      await this.lockPeriod(transaction, period.id);
      const currentPeriod =
        await transaction.companyAiUsagePeriod.findUniqueOrThrow({
          where: { id: period.id, companyId },
        });

      if (currentPeriod.analysesCount + inputs.length > monthlyLimit) {
        throw new HttpException(
          {
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            code: 'AI_MONTHLY_ANALYSIS_LIMIT_REACHED',
            message: `La limite mensuelle de ${monthlyLimit} analyses documentaires est atteinte.`,
            monthlyLimit,
            usedAnalyses: currentPeriod.analysesCount,
            requestedAnalyses: inputs.length,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      await transaction.companyAiUsagePeriod.update({
        where: { id: period.id, companyId },
        data: { analysesCount: { increment: inputs.length } },
      });
      return Promise.all(
        inputs.map((input) =>
          transaction.documentImport.create({
            data: {
              ...input,
              aiUsagePeriodId: period.id,
              aiUsageStatus: 'RESERVE',
            },
          }),
        ),
      );
    });
  }

  async markRequestStarted(companyId: string, importId: string) {
    await this.prisma.$transaction(async (transaction) => {
      const initialImport = await this.findImportUsage(
        transaction,
        companyId,
        importId,
      );
      if (!initialImport.aiUsagePeriodId) {
        throw new Error('AI usage period is missing for document import');
      }
      await this.lockPeriod(transaction, initialImport.aiUsagePeriodId);
      const documentImport = await this.findImportUsage(
        transaction,
        companyId,
        importId,
      );
      if (documentImport.aiUsageStatus !== 'RESERVE') {
        throw new Error('AI analysis reservation is no longer active');
      }
      await transaction.documentImport.update({
        where: { id: importId, companyId },
        data: { aiUsageStatus: 'APPEL_EN_COURS' },
      });
    });
  }

  async markAnalysisCompleted(companyId: string, importId: string) {
    await this.prisma.$transaction(async (transaction) => {
      const initialImport = await this.findImportUsage(
        transaction,
        companyId,
        importId,
      );
      if (!initialImport.aiUsagePeriodId) {
        throw new Error('AI usage period is missing for document import');
      }
      await this.lockPeriod(transaction, initialImport.aiUsagePeriodId);
      const documentImport = await this.findImportUsage(
        transaction,
        companyId,
        importId,
      );
      if (documentImport.aiUsageStatus === 'CONSOMMEE') return;
      if (
        documentImport.aiUsageStatus !== 'APPEL_EN_COURS' &&
        documentImport.aiUsageStatus !== 'INCERTAIN'
      ) {
        throw new Error('Document import has no active AI analysis');
      }
      await transaction.documentImport.update({
        where: { id: importId, companyId },
        data: { aiUsageStatus: 'CONSOMMEE' },
      });
    });
  }

  async finishWithoutUsage(
    companyId: string,
    importId: string,
    requestStarted: boolean,
  ): Promise<boolean> {
    return this.prisma.$transaction(async (transaction) => {
      const initialImport = await this.findImportUsage(
        transaction,
        companyId,
        importId,
      );
      if (
        !initialImport.aiUsagePeriodId ||
        (initialImport.aiUsageStatus !== 'RESERVE' &&
          initialImport.aiUsageStatus !== 'APPEL_EN_COURS')
      ) {
        return false;
      }

      await this.lockPeriod(transaction, initialImport.aiUsagePeriodId);
      const documentImport = await this.findImportUsage(
        transaction,
        companyId,
        importId,
      );
      if (
        !documentImport.aiUsagePeriodId ||
        (documentImport.aiUsageStatus !== 'RESERVE' &&
          documentImport.aiUsageStatus !== 'APPEL_EN_COURS')
      ) {
        return false;
      }
      if (requestStarted) {
        await transaction.documentImport.update({
          where: { id: importId, companyId },
          data: { aiUsageStatus: 'INCERTAIN' },
        });
        return true;
      }

      await transaction.companyAiUsagePeriod.update({
        where: {
          id: documentImport.aiUsagePeriodId,
          companyId,
        },
        data: { analysesCount: { decrement: 1 } },
      });
      await transaction.documentImport.update({
        where: { id: importId, companyId },
        data: { aiUsageStatus: 'NON_FACTURE' },
      });
      return true;
    });
  }

  async recoverStaleReservations(createdBefore: Date) {
    const staleImports = await this.prisma.documentImport.findMany({
      where: {
        aiUsageStatus: { in: ['RESERVE', 'APPEL_EN_COURS'] },
        createdAt: { lte: createdBefore },
      },
      select: { id: true, companyId: true, aiUsageStatus: true },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });

    for (const staleImport of staleImports) {
      const recovered = await this.finishWithoutUsage(
        staleImport.companyId,
        staleImport.id,
        staleImport.aiUsageStatus === 'APPEL_EN_COURS',
      );
      if (recovered) {
        await this.prisma.documentImport.updateMany({
          where: {
            id: staleImport.id,
            companyId: staleImport.companyId,
            status: 'EN_COURS',
          },
          data: {
            status: 'ECHEC',
            errorCode: 'ANALYSIS_INTERRUPTED',
          },
        });
      }
    }
  }

  async getCurrentUsage(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: {
        aiMonthlyAnalysisLimit: true,
        plan: { select: { monthlyAiAnalysisLimit: true } },
      },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    const periodStart = getCurrentPeriodStart();
    const periodEnd = getNextPeriodStart(periodStart);
    const period = await this.prisma.companyAiUsagePeriod.findUnique({
      where: { companyId_periodStart: { companyId, periodStart } },
    });
    const usedAnalyses = period?.analysesCount ?? 0;
    const monthlyLimit =
      company.plan.monthlyAiAnalysisLimit ?? company.aiMonthlyAnalysisLimit;

    return {
      periodStart,
      periodEnd,
      monthlyLimit,
      usedAnalyses,
      remainingAnalyses: Math.max(0, monthlyLimit - usedAnalyses),
      canAnalyze: usedAnalyses < monthlyLimit,
    };
  }

  private async lockCompany(
    transaction: Prisma.TransactionClient,
    companyId: string,
  ) {
    await transaction.$queryRaw(
      Prisma.sql`SELECT "id" FROM "Company" WHERE "id" = ${companyId} FOR UPDATE`,
    );
  }

  private async lockPeriod(
    transaction: Prisma.TransactionClient,
    periodId: string,
  ) {
    await transaction.$queryRaw(
      Prisma.sql`SELECT "id" FROM "CompanyAiUsagePeriod" WHERE "id" = ${periodId} FOR UPDATE`,
    );
  }

  private findImportUsage(
    transaction: Prisma.TransactionClient,
    companyId: string,
    importId: string,
  ) {
    return transaction.documentImport.findFirstOrThrow({
      where: { id: importId, companyId },
      select: {
        aiUsagePeriodId: true,
        aiUsageStatus: true,
      },
    });
  }
}

function getCurrentPeriodStart(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

function getNextPeriodStart(periodStart: Date) {
  return new Date(
    Date.UTC(periodStart.getUTCFullYear(), periodStart.getUTCMonth() + 1, 1),
  );
}
