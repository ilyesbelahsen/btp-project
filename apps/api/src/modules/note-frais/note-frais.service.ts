import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ControleNoteFraisDto } from './dto/controle-note-frais.dto';
import { CreateNoteFraisDto } from './dto/create-note-frais.dto';
import { NoteFraisJustificatifStorage } from './note-frais-justificatif.storage';

const noteFraisInclude = {
  chantier: { select: { id: true, name: true } },
  declarant: { select: { id: true, firstName: true, lastName: true } },
  traiteePar: { select: { id: true, firstName: true, lastName: true } },
  rembourseePar: { select: { id: true, firstName: true, lastName: true } },
  historique: {
    include: {
      auteur: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: 'desc' as const },
  },
} satisfies Prisma.NoteFraisInclude;

export type NoteFraisAvecRelations = Prisma.NoteFraisGetPayload<{
  include: typeof noteFraisInclude;
}>;

type NoteFraisJustificatif = {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  downloadUrl: string;
};

export type NoteFraisResponse = Omit<
  NoteFraisAvecRelations,
  | 'justificatifObjectKey'
  | 'justificatifMimeType'
  | 'justificatifOriginalName'
  | 'justificatifSizeBytes'
  | 'justificatifUploadedAt'
> & {
  justificatif: NoteFraisJustificatif | null;
};

@Injectable()
export class NoteFraisService {
  private readonly logger = new Logger(NoteFraisService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly justificatifStorage: NoteFraisJustificatifStorage,
  ) {}

  async create(
    companyId: string,
    declarantId: string,
    requesterRole: string,
    dto: CreateNoteFraisDto,
    justificatif: Express.Multer.File,
  ): Promise<NoteFraisResponse> {
    const declarant = await this.prisma.user.findFirst({
      where: { id: declarantId, companyId },
      select: { id: true },
    });
    if (!declarant) throw new NotFoundException('Déclarant introuvable');

    const chantier = await this.prisma.chantier.findFirst({
      where: { id: dto.chantierId, companyId },
      select: { id: true },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');

    if (requesterRole === 'CONDUCTEUR') {
      await this.ensureChantierAccess(
        dto.chantierId,
        companyId,
        declarantId,
        'conducteurs',
      );
    }
    if (requesterRole === 'OUVRIER') {
      await this.ensureChantierAccess(
        dto.chantierId,
        companyId,
        declarantId,
        'ouvriers',
      );
    }

    const id = randomUUID();
    const storedFile = await this.justificatifStorage.upload(
      companyId,
      id,
      justificatif,
    );

    try {
      await this.prisma.$transaction(async (transaction) => {
        await transaction.noteFrais.create({
          data: {
            id,
            companyId,
            chantierId: dto.chantierId,
            declarantId,
            categorie: dto.categorie,
            montant: dto.montant,
            date: new Date(dto.date),
            description: dto.description.trim(),
            justificatifObjectKey: storedFile.objectKey,
            justificatifMimeType: storedFile.mimeType,
            justificatifOriginalName: storedFile.originalName,
            justificatifSizeBytes: storedFile.sizeBytes,
            justificatifUploadedAt: new Date(),
          },
          select: { id: true },
        });
        await transaction.noteFraisHistorique.create({
          data: {
            noteFraisId: id,
            companyId,
            statut: 'EN_ATTENTE',
            auteurId: declarantId,
          },
        });
      });
    } catch (error) {
      try {
        await this.justificatifStorage.delete(storedFile.objectKey);
      } catch (cleanupError) {
        const detail =
          cleanupError instanceof Error
            ? cleanupError.message
            : String(cleanupError);
        this.logger.error(
          `Impossible de supprimer le justificatif orphelin de la note ${id}: ${detail}`,
        );
      }
      throw error;
    }

    return this.toResponse(await this.findOneForCompany(id, companyId));
  }

  async findAll(
    companyId: string,
    userId: string,
    userRole: string,
    chantierId?: string,
  ): Promise<NoteFraisResponse[]> {
    const where: Prisma.NoteFraisWhereInput = { companyId };
    if (chantierId) where.chantierId = chantierId;
    if (userRole === 'OUVRIER') where.declarantId = userId;
    if (userRole === 'CONDUCTEUR') {
      where.chantier = { conducteurs: { some: { id: userId } } };
    }

    const notes = await this.prisma.noteFrais.findMany({
      where,
      include: noteFraisInclude,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });
    return Promise.all(notes.map((note) => this.toResponse(note)));
  }

  async controler(
    id: string,
    companyId: string,
    auteurId: string,
    dto: ControleNoteFraisDto,
  ): Promise<NoteFraisResponse> {
    const noteFrais = await this.prisma.noteFrais.findFirst({
      where: { id, companyId },
      select: { id: true, statut: true },
    });
    if (!noteFrais) throw new NotFoundException('Note de frais introuvable');
    if (noteFrais.statut !== 'EN_ATTENTE') {
      throw new ConflictException('Cette note de frais a déjà été traitée');
    }

    const motif = dto.motifRejet?.trim() || null;
    if (dto.statut === 'REJETEE' && !motif) {
      throw new BadRequestException('Le motif de rejet est obligatoire');
    }

    await this.prisma.$transaction(async (transaction) => {
      const updated = await transaction.noteFrais.updateMany({
        where: { id, companyId, statut: 'EN_ATTENTE' },
        data: {
          statut: dto.statut,
          motifRejet: dto.statut === 'REJETEE' ? motif : null,
          traiteeParId: auteurId,
          traiteeAt: new Date(),
        },
      });
      if (updated.count !== 1) {
        throw new ConflictException('Cette note de frais a déjà été traitée');
      }
      await transaction.noteFraisHistorique.create({
        data: {
          noteFraisId: id,
          companyId,
          statut: dto.statut,
          motif: dto.statut === 'REJETEE' ? motif : null,
          auteurId,
        },
      });
    });

    return this.toResponse(await this.findOneForCompany(id, companyId));
  }

  async rembourser(
    id: string,
    companyId: string,
    auteurId: string,
    dateRemboursement: string,
  ): Promise<NoteFraisResponse> {
    const noteFrais = await this.prisma.noteFrais.findFirst({
      where: { id, companyId },
      select: { id: true, statut: true },
    });
    if (!noteFrais) throw new NotFoundException('Note de frais introuvable');
    if (noteFrais.statut !== 'ACCEPTEE') {
      throw new ConflictException(
        'Seule une note de frais acceptée peut être remboursée',
      );
    }

    await this.prisma.$transaction(async (transaction) => {
      const updated = await transaction.noteFrais.updateMany({
        where: { id, companyId, statut: 'ACCEPTEE' },
        data: {
          statut: 'REMBOURSEE',
          dateRemboursement: new Date(dateRemboursement),
          rembourseeParId: auteurId,
        },
      });
      if (updated.count !== 1) {
        throw new ConflictException(
          'Cette note de frais ne peut plus être remboursée',
        );
      }
      await transaction.noteFraisHistorique.create({
        data: {
          noteFraisId: id,
          companyId,
          statut: 'REMBOURSEE',
          auteurId,
        },
      });
    });

    return this.toResponse(await this.findOneForCompany(id, companyId));
  }

  private async ensureChantierAccess(
    chantierId: string,
    companyId: string,
    userId: string,
    relation: 'conducteurs' | 'ouvriers',
  ): Promise<void> {
    const where: Prisma.ChantierWhereInput = { id: chantierId, companyId };
    if (relation === 'conducteurs') {
      where.conducteurs = { some: { id: userId } };
    } else {
      where.ouvriers = { some: { id: userId } };
    }
    const chantier = await this.prisma.chantier.findFirst({
      where,
      select: { id: true },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
  }

  private async findOneForCompany(
    id: string,
    companyId: string,
  ): Promise<NoteFraisAvecRelations> {
    const noteFrais = await this.prisma.noteFrais.findFirst({
      where: { id, companyId },
      include: noteFraisInclude,
    });
    if (!noteFrais) throw new NotFoundException('Note de frais introuvable');
    return noteFrais;
  }

  private async toResponse(
    noteFrais: NoteFraisAvecRelations,
  ): Promise<NoteFraisResponse> {
    const {
      justificatifObjectKey,
      justificatifMimeType,
      justificatifOriginalName,
      justificatifSizeBytes,
      justificatifUploadedAt,
      ...noteWithoutStorageKey
    } = noteFrais;

    const hasNoJustificatif =
      !justificatifObjectKey &&
      !justificatifMimeType &&
      !justificatifOriginalName &&
      justificatifSizeBytes === null &&
      !justificatifUploadedAt;
    if (hasNoJustificatif) {
      return { ...noteWithoutStorageKey, justificatif: null };
    }

    if (
      !justificatifObjectKey ||
      !justificatifMimeType ||
      !justificatifOriginalName ||
      justificatifSizeBytes === null ||
      !justificatifUploadedAt
    ) {
      throw new InternalServerErrorException(
        'Les informations du justificatif de cette note sont incomplètes',
      );
    }

    return {
      ...noteWithoutStorageKey,
      justificatif: {
        fileName: justificatifOriginalName,
        mimeType: justificatifMimeType,
        sizeBytes: justificatifSizeBytes,
        uploadedAt: justificatifUploadedAt.toISOString(),
        downloadUrl: await this.justificatifStorage.getDownloadUrl(
          justificatifObjectKey,
        ),
      },
    };
  }
}
