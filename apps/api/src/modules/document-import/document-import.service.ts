import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DocumentImportContext,
  DocumentImport as PrismaDocumentImport,
  DocumentImportStatus,
  Prisma,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ChantierService } from '../chantier/chantier.service';
import { TacheChantierService } from '../tache-chantier/tache-chantier.service';
import { DepenseService } from '../depense/depense.service';
import { CreateDocumentImportDto } from './dto/create-document-import.dto';
import { ConfirmDocumentImportDto } from './dto/confirm-document-import.dto';
import {
  DocumentImportStorage,
  type ValidatedDocumentFile,
} from './document-import.storage';
import { OpenAiDocumentAnalyzer } from './openai-document-analyzer.service';
import { DocumentAiUsageService } from './document-ai-usage.service';
import type { DocumentImportDraft } from './document-import.schemas';

const RETENTION_HOURS = 24;
const PURGE_INTERVAL_MS = 60 * 60 * 1000;
const MAX_BATCH_FILES = 5;
const MAX_BATCH_TOTAL_SIZE = 50 * 1024 * 1024;

type Requester = {
  id: string;
  companyId: string;
  role: string;
};

type PublicDocumentImport = {
  id: string;
  context: DocumentImportContext;
  chantierId: string | null;
  fileName: string;
  contentType: string;
  status: DocumentImportStatus;
  draft: Prisma.JsonValue | null;
  errorCode: string | null;
  confirmedEntityId: string | null;
  expiresAt: Date;
  createdAt: Date;
};

@Injectable()
export class DocumentImportService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DocumentImportService.name);
  private purgeTimer: NodeJS.Timeout | undefined;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly storage: DocumentImportStorage,
    private readonly analyzer: OpenAiDocumentAnalyzer,
    private readonly aiUsage: DocumentAiUsageService,
    private readonly chantierService: ChantierService,
    private readonly tacheService: TacheChantierService,
    private readonly depenseService: DepenseService,
  ) {}

  onModuleInit() {
    this.purgeTimer = setInterval(() => {
      void this.purgeExpired().catch(() => {
        this.logger.error('Scheduled document import cleanup failed');
      });
    }, PURGE_INTERVAL_MS);
    this.purgeTimer.unref();
    void this.purgeExpired().catch(() => {
      this.logger.error('Initial document import cleanup failed');
    });
  }

  onModuleDestroy() {
    if (this.purgeTimer) clearInterval(this.purgeTimer);
  }

  async create(
    requester: Requester,
    dto: CreateDocumentImportDto,
    file: Express.Multer.File | undefined,
  ): Promise<PublicDocumentImport> {
    this.assertContextRole(dto.context, requester.role);
    if (dto.context === 'CREATION_CHANTIER') {
      if (dto.chantierId) {
        throw new ConflictException(
          'Un identifiant de chantier ne s’applique pas à une création',
        );
      }
    } else {
      if (!dto.chantierId) {
        throw new ConflictException(
          'Un chantier existant est requis pour cet import',
        );
      }
      await this.assertChantierAccess(
        dto.chantierId,
        requester.companyId,
        requester.id,
        requester.role,
      );
    }

    const document = this.storage.validateFile(file);
    const fallbackModel = this.config.get<string>('OPENAI_MODEL');
    const mappingModel =
      this.config.get<string>('OPENAI_DOCUMENT_MAPPING_MODEL') ??
      fallbackModel ??
      'gpt-6-luna';
    const modelLogFields = `model=${mappingModel}`;
    const importId = randomUUID();
    const startedAt = Date.now();
    let documentImport = await this.aiUsage.reserveImport({
      id: importId,
      companyId: requester.companyId,
      createdById: requester.id,
      chantierId: dto.chantierId,
      context: dto.context,
      fileName: document.fileName,
      contentType: document.contentType,
      status: 'EN_COURS',
      expiresAt: new Date(Date.now() + RETENTION_HOURS * 60 * 60 * 1000),
    });
    let requestStarted = false;
    let analyzedDraft: DocumentImportDraft;

    try {
      const objectKey = await this.storage.upload(
        requester.companyId,
        document,
      );
      documentImport = await this.prisma.documentImport.update({
        where: { id: importId, companyId: requester.companyId },
        data: { objectKey },
      });
      const fileBuffer = await this.storage.download(objectKey);
      analyzedDraft = await this.analyzer.analyze(
        importId,
        document.fileName,
        document.contentType,
        fileBuffer,
        dto.context,
        {
          onRequestStarted: async () => {
            await this.aiUsage.markRequestStarted(
              requester.companyId,
              importId,
            );
            requestStarted = true;
          },
          onAnalysisCompleted: () =>
            this.aiUsage.markAnalysisCompleted(requester.companyId, importId),
          onNoCharge: async () => {
            await this.aiUsage.finishWithoutUsage(
              requester.companyId,
              importId,
              false,
            );
          },
        },
      );
      const analyzed = await this.prisma.documentImport.updateMany({
        where: {
          id: importId,
          companyId: requester.companyId,
          status: 'EN_COURS',
        },
        data: {
          status: 'A_VERIFIER',
          draft: analyzedDraft,
        },
      });
      if (analyzed.count !== 1) {
        throw new ConflictException(
          'L’import n’est plus disponible après son analyse',
        );
      }
      this.logger.log(
        `Document import ${importId} company=${requester.companyId} status=A_VERIFIER provider=OpenAI ${modelLogFields} pdfPages=${document.pdfPageCount ?? 'not_measured'} sourceRows=${document.workbookStats?.rowCount ?? 'not_measured'} worksheets=${document.workbookStats?.worksheetCount ?? 'not_measured'} durationMs=${Date.now() - startedAt}`,
      );
    } catch (error) {
      await this.aiUsage.finishWithoutUsage(
        requester.companyId,
        importId,
        requestStarted,
      );
      await this.prisma.documentImport.updateMany({
        where: {
          id: importId,
          companyId: requester.companyId,
          status: 'EN_COURS',
        },
        data: { status: 'ECHEC', errorCode: 'ANALYSIS_FAILED' },
      });
      this.logger.warn(
        `Document import ${importId} company=${requester.companyId} status=ECHEC provider=OpenAI ${modelLogFields} pdfPages=${document.pdfPageCount ?? 'not_measured'} sourceRows=${document.workbookStats?.rowCount ?? 'not_measured'} worksheets=${document.workbookStats?.worksheetCount ?? 'not_measured'} durationMs=${Date.now() - startedAt}`,
      );
      throw error;
    }

    return this.toPublicDocumentImport(
      documentImport,
      'A_VERIFIER',
      analyzedDraft,
      null,
    );
  }

  async createBatch(
    requester: Requester,
    files: Express.Multer.File[] | undefined,
  ): Promise<PublicDocumentImport> {
    this.assertContextRole('CREATION_CHANTIER', requester.role);
    if (!files || files.length < 2 || files.length > MAX_BATCH_FILES) {
      throw new BadRequestException(
        `Sélectionnez entre 2 et ${MAX_BATCH_FILES} documents.`,
      );
    }

    const documents = files.map((file) => this.storage.validateFile(file));
    const totalSize = documents.reduce(
      (total, document) => total + document.buffer.length,
      0,
    );
    if (totalSize > MAX_BATCH_TOTAL_SIZE) {
      throw new BadRequestException(
        'La taille totale des documents ne doit pas dépasser 50 Mo.',
      );
    }

    const importIds = documents.map(() => randomUUID());
    const batchParentId = importIds[0];
    if (!batchParentId) {
      throw new Error('Document batch parent was not created');
    }
    const expiresAt = new Date(Date.now() + RETENTION_HOURS * 60 * 60 * 1000);
    const reservations = documents.map((document, index) => {
      const id = importIds[index];
      if (!id) throw new Error('Document batch reservation ID is missing');
      return {
        id,
        companyId: requester.companyId,
        createdById: requester.id,
        context: 'CREATION_CHANTIER' as const,
        fileName: document.fileName,
        contentType: document.contentType,
        status: 'EN_COURS' as const,
        expiresAt,
        ...(index > 0 && { batchParentId }),
      };
    });
    const imports = await this.aiUsage.reserveImports(reservations);

    const analysisResults = await Promise.allSettled(
      documents.map((document, index) => {
        const documentImport = imports[index];
        if (!documentImport) {
          throw new Error('Document batch reservation is incomplete');
        }
        return this.analyzeReservedDocument(
          requester,
          documentImport,
          document,
        );
      }),
    );
    const failedFileNames = analysisResults.flatMap((result, index) =>
      result.status === 'rejected'
        ? [documents[index]?.fileName ?? 'fichier']
        : [],
    );
    if (failedFileNames.length > 0) {
      await this.failBatch(requester.companyId, imports);
      throw new ConflictException(
        `Lot annulé : l’analyse a échoué pour ${failedFileNames.join(', ')}. Aucun résultat partiel n’a été conservé.`,
      );
    }

    const completedResults = analysisResults.map((result) => {
      if (result.status !== 'fulfilled') {
        throw new Error('A failed document analysis cannot be reconciled');
      }
      return result.value;
    });
    const analyzedDocuments = completedResults.map((result, index) => {
      const document = documents[index];
      if (!document) throw new Error('Document batch source is missing');
      return {
        id: result.id,
        fileName: document.fileName,
        contentType: document.contentType,
        draft: result.draft,
      };
    });

    let reconciledDraft: DocumentImportDraft;
    try {
      reconciledDraft = await this.analyzer.reconcileCreationDrafts(
        batchParentId,
        analyzedDocuments,
      );
      const saved = await this.prisma.documentImport.updateMany({
        where: {
          id: batchParentId,
          companyId: requester.companyId,
          status: 'A_VERIFIER',
          batchParentId: null,
        },
        data: { draft: reconciledDraft },
      });
      if (saved.count !== 1) {
        throw new ConflictException(
          'Le lot n’est plus disponible après sa synchronisation',
        );
      }
    } catch (error) {
      await this.failBatch(requester.companyId, imports);
      throw error;
    }

    await Promise.all(
      completedResults.map(async (result, index) => {
        const documentImport = imports[index];
        if (!documentImport) {
          throw new Error('Document batch import record is missing');
        }
        await this.deleteStoredObject(
          result.objectKey,
          result.id,
          requester.companyId,
        );
        if (index > 0) {
          await this.prisma.documentImport.updateMany({
            where: {
              id: documentImport.id,
              companyId: requester.companyId,
              batchParentId,
            },
            data: { status: 'EXPIRE', draft: Prisma.DbNull },
          });
        }
      }),
    );
    const parentImport = imports[0];
    if (!parentImport) throw new Error('Document batch parent is missing');
    this.logger.log(
      `Document import batch ${batchParentId} company=${requester.companyId} status=A_VERIFIER provider=OpenAI documents=${documents.length} model=${this.config.get<string>('OPENAI_DOCUMENT_MAPPING_MODEL') ?? this.config.get<string>('OPENAI_MODEL') ?? 'gpt-6-luna'}`,
    );
    return this.toPublicDocumentImport(
      parentImport,
      'A_VERIFIER',
      reconciledDraft,
      null,
    );
  }

  async getUsage(requester: Requester) {
    if (requester.role !== 'PATRON') {
      throw new ForbiddenException(
        'Seul le patron peut consulter le quota mensuel d’analyses',
      );
    }
    return this.aiUsage.getCurrentUsage(requester.companyId);
  }

  private async analyzeReservedDocument(
    requester: Requester,
    documentImport: Pick<
      PrismaDocumentImport,
      'id' | 'fileName' | 'contentType'
    >,
    document: ValidatedDocumentFile,
  ) {
    const startedAt = Date.now();
    let objectKey: string | null = null;
    let requestStarted = false;
    try {
      objectKey = await this.storage.upload(requester.companyId, document);
      const savedObjectKey = await this.prisma.documentImport.updateMany({
        where: {
          id: documentImport.id,
          companyId: requester.companyId,
          status: 'EN_COURS',
        },
        data: { objectKey },
      });
      if (savedObjectKey.count !== 1) {
        throw new ConflictException(
          'Le document n’est plus disponible pour analyse',
        );
      }

      const fileBuffer = await this.storage.download(objectKey);
      const draft = await this.analyzer.analyze(
        documentImport.id,
        document.fileName,
        document.contentType,
        fileBuffer,
        'CREATION_CHANTIER',
        {
          onRequestStarted: async () => {
            await this.aiUsage.markRequestStarted(
              requester.companyId,
              documentImport.id,
            );
            requestStarted = true;
          },
          onAnalysisCompleted: () =>
            this.aiUsage.markAnalysisCompleted(
              requester.companyId,
              documentImport.id,
            ),
          onNoCharge: () =>
            this.aiUsage
              .finishWithoutUsage(requester.companyId, documentImport.id, false)
              .then(() => undefined),
        },
      );
      if (draft.context !== 'CREATION_CHANTIER') {
        throw new Error('Document analysis returned an unexpected context');
      }
      const completed = await this.prisma.documentImport.updateMany({
        where: {
          id: documentImport.id,
          companyId: requester.companyId,
          status: 'EN_COURS',
        },
        data: { status: 'A_VERIFIER', draft },
      });
      if (completed.count !== 1) {
        throw new ConflictException(
          'Le document n’est plus disponible après son analyse',
        );
      }
      this.logger.log(
        `Document import ${documentImport.id} company=${requester.companyId} status=A_VERIFIER provider=OpenAI model=${this.config.get<string>('OPENAI_DOCUMENT_MAPPING_MODEL') ?? this.config.get<string>('OPENAI_MODEL') ?? 'gpt-6-luna'} pdfPages=${document.pdfPageCount ?? 'not_measured'} sourceRows=${document.workbookStats?.rowCount ?? 'not_measured'} worksheets=${document.workbookStats?.worksheetCount ?? 'not_measured'} batch=1 durationMs=${Date.now() - startedAt}`,
      );
      return { id: documentImport.id, draft, objectKey };
    } catch (error) {
      await this.aiUsage.finishWithoutUsage(
        requester.companyId,
        documentImport.id,
        requestStarted,
      );
      await this.prisma.documentImport.updateMany({
        where: {
          id: documentImport.id,
          companyId: requester.companyId,
          status: 'EN_COURS',
        },
        data: { status: 'ECHEC', errorCode: 'ANALYSIS_FAILED' },
      });
      if (objectKey) {
        await this.deleteStoredObject(
          objectKey,
          documentImport.id,
          requester.companyId,
        );
      }
      this.logger.warn(
        `Document import ${documentImport.id} company=${requester.companyId} status=ECHEC provider=OpenAI batch=1 durationMs=${Date.now() - startedAt}`,
      );
      throw error;
    }
  }

  private async failBatch(companyId: string, imports: PrismaDocumentImport[]) {
    const batchImports = await this.prisma.documentImport.findMany({
      where: {
        id: { in: imports.map((documentImport) => documentImport.id) },
        companyId,
      },
      select: { id: true, objectKey: true },
    });
    await Promise.all(
      batchImports.map(async (documentImport) => {
        await this.aiUsage.finishWithoutUsage(
          companyId,
          documentImport.id,
          false,
        );
        await this.prisma.documentImport.updateMany({
          where: {
            id: documentImport.id,
            companyId,
            status: { in: ['EN_COURS', 'A_VERIFIER'] },
          },
          data: {
            status: 'ECHEC',
            draft: Prisma.DbNull,
            errorCode: 'BATCH_ANALYSIS_FAILED',
          },
        });
        await this.deleteStoredObject(
          documentImport.objectKey,
          documentImport.id,
          companyId,
        );
      }),
    );
  }

  async findOne(
    id: string,
    requester: Requester,
  ): Promise<PublicDocumentImport> {
    const documentImport = await this.findOwnedImport(id, requester.companyId);
    await this.assertImportAccess(documentImport, requester);
    const currentImport = await this.expireIfNeeded(documentImport);
    return this.toPublicDocumentImport(
      currentImport,
      currentImport.status,
      currentImport.draft,
      currentImport.errorCode,
      currentImport.confirmedEntityId,
    );
  }

  async abandon(id: string, requester: Requester) {
    const documentImport = await this.findOwnedImport(id, requester.companyId);
    await this.assertImportAccess(documentImport, requester);
    if (documentImport.status === 'CONFIRME') {
      throw new ConflictException(
        'Un import confirmé ne peut pas être abandonné',
      );
    }
    await this.markExpired(documentImport);
    return { id, status: 'EXPIRE' as const };
  }

  async confirm(
    id: string,
    requester: Requester,
    dto: ConfirmDocumentImportDto,
  ) {
    const documentImport = await this.findOwnedImport(id, requester.companyId);
    await this.assertImportAccess(documentImport, requester);

    if (documentImport.status === 'CONFIRME') {
      return {
        id: documentImport.id,
        status: documentImport.status,
        entityId: documentImport.confirmedEntityId,
      };
    }
    if (documentImport.expiresAt <= new Date()) {
      await this.markExpired(documentImport);
      throw new GoneException('Cet import a expiré');
    }
    if (documentImport.status !== 'A_VERIFIER') {
      throw new ConflictException(
        'Cet import n’est pas disponible pour confirmation',
      );
    }

    const entityId = await this.prisma.$transaction(async (transaction) => {
      const claim = await transaction.documentImport.updateMany({
        where: {
          id,
          companyId: requester.companyId,
          status: 'A_VERIFIER',
          expiresAt: { gt: new Date() },
        },
        data: { status: 'EN_COURS' },
      });
      if (claim.count !== 1) {
        const latest = await transaction.documentImport.findFirst({
          where: { id, companyId: requester.companyId },
        });
        if (latest?.status === 'CONFIRME') {
          return latest.confirmedEntityId ?? id;
        }
        throw new ConflictException(
          'Cet import a déjà été confirmé ou n’est plus disponible',
        );
      }

      let confirmedEntityId: string;
      if (documentImport.context === 'CREATION_CHANTIER') {
        confirmedEntityId = await this.confirmChantier(
          transaction,
          requester,
          dto,
        );
      } else if (documentImport.context === 'TACHES') {
        confirmedEntityId = await this.confirmTaches(
          transaction,
          documentImport,
          requester,
          dto,
        );
      } else {
        confirmedEntityId = await this.confirmDepense(
          transaction,
          documentImport,
          requester,
          dto,
        );
      }

      const completed = await transaction.documentImport.updateMany({
        where: { id, companyId: requester.companyId, status: 'EN_COURS' },
        data: {
          status: 'CONFIRME',
          confirmedEntityId,
          draft: Prisma.DbNull,
          errorCode: null,
        },
      });
      if (completed.count !== 1) {
        throw new ConflictException('La confirmation de cet import a échoué');
      }
      return confirmedEntityId;
    });

    await this.deleteStoredObject(
      documentImport.objectKey,
      id,
      requester.companyId,
    );
    return { id, status: 'CONFIRME' as const, entityId };
  }

  private async confirmChantier(
    transaction: Prisma.TransactionClient,
    requester: Requester,
    dto: ConfirmDocumentImportDto,
  ) {
    if (!dto.chantier || dto.depense) {
      throw new ConflictException(
        'Les informations du chantier à confirmer sont requises',
      );
    }
    const chantier = await this.chantierService.createWithTachesInTransaction(
      transaction,
      requester.companyId,
      dto.chantier,
      dto.taches ?? [],
    );
    return chantier.id;
  }

  private async confirmTaches(
    transaction: Prisma.TransactionClient,
    documentImport: { chantierId: string | null },
    requester: Requester,
    dto: ConfirmDocumentImportDto,
  ) {
    if (
      !documentImport.chantierId ||
      !dto.taches?.length ||
      dto.chantier ||
      dto.depense
    ) {
      throw new ConflictException('Sélectionnez au moins une tâche à ajouter');
    }
    await this.tacheService.addManyInTransaction(
      transaction,
      documentImport.chantierId,
      requester.companyId,
      dto.taches,
      requester.id,
      requester.role,
    );
    return documentImport.chantierId;
  }

  private async confirmDepense(
    transaction: Prisma.TransactionClient,
    documentImport: { id: string; chantierId: string | null },
    requester: Requester,
    dto: ConfirmDocumentImportDto,
  ) {
    if (
      !documentImport.chantierId ||
      !dto.depense ||
      dto.chantier ||
      dto.taches
    ) {
      throw new ConflictException(
        'Les informations de dépense à confirmer sont requises',
      );
    }
    const depense = await this.depenseService.create(
      requester.companyId,
      {
        ...dto.depense,
        chantierId: documentImport.chantierId,
      },
      `document-import:${documentImport.id}`,
      requester.id,
      requester.role,
      transaction,
    );
    return depense.id;
  }

  private assertContextRole(context: DocumentImportContext, role: string) {
    if (context === 'CREATION_CHANTIER') {
      if (!['ADMIN', 'PATRON'].includes(role)) {
        throw new NotFoundException('Import introuvable');
      }
      return;
    }
    if (!['ADMIN', 'PATRON', 'CONDUCTEUR'].includes(role)) {
      throw new NotFoundException('Import introuvable');
    }
  }

  private async assertChantierAccess(
    chantierId: string,
    companyId: string,
    userId: string,
    role: string,
  ) {
    const chantier = await this.prisma.chantier.findFirst({
      where: {
        id: chantierId,
        companyId,
        ...(role === 'CONDUCTEUR' && {
          conducteurs: { some: { id: userId } },
        }),
      },
      select: { id: true },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
  }

  private async assertImportAccess(
    documentImport: {
      context: DocumentImportContext;
      chantierId: string | null;
    },
    requester: Requester,
  ) {
    this.assertContextRole(documentImport.context, requester.role);
    if (requester.role === 'CONDUCTEUR' && documentImport.chantierId) {
      await this.assertChantierAccess(
        documentImport.chantierId,
        requester.companyId,
        requester.id,
        requester.role,
      );
    }
  }

  private async findOwnedImport(id: string, companyId: string) {
    const documentImport = await this.prisma.documentImport.findFirst({
      where: { id, companyId },
    });
    if (!documentImport || documentImport.batchParentId) {
      throw new NotFoundException('Import introuvable');
    }
    return documentImport;
  }

  private async expireIfNeeded(
    documentImport: Awaited<ReturnType<typeof this.findOwnedImport>>,
  ) {
    if (
      documentImport.expiresAt > new Date() ||
      documentImport.status === 'CONFIRME' ||
      documentImport.status === 'EXPIRE'
    ) {
      return documentImport;
    }
    return this.markExpired(documentImport);
  }

  private async markExpired(
    documentImport: Awaited<ReturnType<typeof this.findOwnedImport>>,
  ) {
    const updatedCount = await this.prisma.documentImport.updateMany({
      where: {
        id: documentImport.id,
        companyId: documentImport.companyId,
        status: { not: 'CONFIRME' },
      },
      data: { status: 'EXPIRE', draft: Prisma.DbNull },
    });
    if (
      updatedCount.count === 0 &&
      documentImport.status !== 'EXPIRE' &&
      documentImport.status !== 'CONFIRME'
    ) {
      throw new ConflictException('Cet import ne peut plus être supprimé');
    }
    await this.deleteStoredObject(
      documentImport.objectKey,
      documentImport.id,
      documentImport.companyId,
    );
    return this.prisma.documentImport.findFirstOrThrow({
      where: { id: documentImport.id, companyId: documentImport.companyId },
    });
  }

  private async deleteStoredObject(
    objectKey: string | null,
    importId: string,
    companyId: string,
  ) {
    if (!objectKey) return;
    try {
      await this.storage.delete(objectKey);
      await this.prisma.documentImport.updateMany({
        where: { id: importId, companyId, objectKey },
        data: { objectKey: null },
      });
    } catch {
      this.logger.error(
        `Temporary document cleanup failed for import ${importId}`,
      );
    }
  }

  private async purgeExpired() {
    await this.aiUsage.recoverStaleReservations(
      new Date(Date.now() - 15 * 60 * 1000),
    );
    const imports = await this.prisma.documentImport.findMany({
      where: {
        objectKey: { not: null },
        OR: [{ expiresAt: { lte: new Date() } }, { status: 'CONFIRME' }],
      },
      orderBy: { expiresAt: 'asc' },
      take: 100,
    });
    for (const documentImport of imports) {
      if (documentImport.status !== 'CONFIRME') {
        await this.prisma.documentImport.updateMany({
          where: {
            id: documentImport.id,
            companyId: documentImport.companyId,
          },
          data: { status: 'EXPIRE', draft: Prisma.DbNull },
        });
      }
      await this.deleteStoredObject(
        documentImport.objectKey,
        documentImport.id,
        documentImport.companyId,
      );
    }
  }

  private toPublicDocumentImport(
    documentImport: {
      id: string;
      context: DocumentImportContext;
      chantierId: string | null;
      fileName: string;
      contentType: string;
      expiresAt: Date;
      createdAt: Date;
    },
    status: DocumentImportStatus,
    draft: Prisma.JsonValue | null,
    errorCode: string | null,
    confirmedEntityId?: string | null,
  ): PublicDocumentImport {
    return {
      id: documentImport.id,
      context: documentImport.context,
      chantierId: documentImport.chantierId,
      fileName: documentImport.fileName,
      contentType: documentImport.contentType,
      status,
      draft,
      errorCode,
      confirmedEntityId: confirmedEntityId ?? null,
      expiresAt: documentImport.expiresAt,
      createdAt: documentImport.createdAt,
    };
  }
}
