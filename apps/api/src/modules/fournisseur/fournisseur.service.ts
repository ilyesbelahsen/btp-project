import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { FournisseurDocumentType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { FournisseurDocumentStorage } from './fournisseur-document.storage';
import type {
  CreateFournisseurDto,
  FournisseurType,
} from './dto/create-fournisseur.dto';
import type { UpdateFournisseurDto } from './dto/update-fournisseur.dto';

@Injectable()
export class FournisseurService {
  private readonly logger = new Logger(FournisseurService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly documentStorage: FournisseurDocumentStorage,
  ) {}

  findByType(companyId: string, type: FournisseurType) {
    return this.prisma.fournisseur.findMany({
      where: { companyId, type },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        type: true,
        companyName: true,
        commercialFirstName: true,
        commercialLastName: true,
        commercialPhone: true,
        commercialEmail: true,
        domaine: true,
        fonction: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
      },
    });
  }

  async findOne(id: string, companyId: string) {
    const fournisseur = await this.prisma.fournisseur.findFirst({
      where: { id, companyId },
      select: {
        id: true,
        name: true,
        type: true,
        companyName: true,
        commercialFirstName: true,
        commercialLastName: true,
        commercialPhone: true,
        commercialEmail: true,
        domaine: true,
        fonction: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
        documents: { orderBy: { uploadedAt: 'desc' } },
      },
    });
    if (!fournisseur) throw new NotFoundException('Fournisseur introuvable');

    return {
      ...fournisseur,
      documents: await Promise.all(
        fournisseur.documents.map(async (document) => ({
          id: document.id,
          type: document.type,
          customType: document.customType,
          fileName: document.fileName,
          uploadedAt: document.uploadedAt,
          downloadUrl: await this.documentStorage.getDownloadUrl(
            document.objectKey,
          ),
        })),
      ),
    };
  }

  create(companyId: string, dto: CreateFournisseurDto) {
    const companyName =
      dto.type === 'MATERIAUX' ? dto.companyName?.trim() : undefined;
    const isSubcontractor = dto.type === 'SOUS_TRAITANCE';
    const firstName = isSubcontractor ? dto.firstName?.trim() : undefined;
    const lastName = isSubcontractor ? dto.lastName?.trim() : undefined;

    return this.prisma.fournisseur.create({
      data: {
        companyId,
        name: companyName ?? `${lastName} ${firstName}`,
        type: dto.type,
        companyName,
        commercialFirstName: isSubcontractor
          ? undefined
          : dto.commercialFirstName?.trim(),
        commercialLastName: isSubcontractor
          ? undefined
          : dto.commercialLastName?.trim(),
        commercialPhone: isSubcontractor
          ? undefined
          : dto.commercialPhone?.trim(),
        commercialEmail: isSubcontractor
          ? undefined
          : dto.commercialEmail?.trim(),
        domaine: isSubcontractor ? undefined : dto.domaine?.trim() || undefined,
        fonction: isSubcontractor
          ? dto.fonction?.trim() || undefined
          : undefined,
        firstName,
        lastName,
        phone: isSubcontractor ? dto.phone?.trim() : undefined,
        email: isSubcontractor ? dto.email?.trim() : undefined,
      },
      select: {
        id: true,
        name: true,
        type: true,
        companyName: true,
        commercialFirstName: true,
        commercialLastName: true,
        commercialPhone: true,
        commercialEmail: true,
        domaine: true,
        fonction: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
      },
    });
  }

  async update(id: string, companyId: string, dto: UpdateFournisseurDto) {
    const fournisseur = await this.prisma.fournisseur.findFirst({
      where: { id, companyId },
      select: { id: true, type: true },
    });
    if (!fournisseur) throw new NotFoundException('Fournisseur introuvable');
    if (fournisseur.type !== dto.type) {
      throw new BadRequestException(
        'Le type du contact ne peut pas être modifié',
      );
    }

    const isSubcontractor = fournisseur.type === 'SOUS_TRAITANCE';
    const firstName = isSubcontractor ? (dto.firstName?.trim() ?? '') : null;
    const lastName = isSubcontractor ? (dto.lastName?.trim() ?? '') : null;
    const companyName = isSubcontractor
      ? null
      : (dto.companyName?.trim() ?? '');

    return this.prisma.fournisseur.update({
      where: { id_companyId: { id, companyId } },
      data: {
        name: isSubcontractor
          ? `${lastName} ${firstName}`
          : (companyName ?? ''),
        companyName,
        commercialFirstName: isSubcontractor
          ? null
          : (dto.commercialFirstName?.trim() ?? ''),
        commercialLastName: isSubcontractor
          ? null
          : (dto.commercialLastName?.trim() ?? ''),
        commercialPhone: isSubcontractor
          ? null
          : dto.commercialPhone?.trim() || null,
        commercialEmail: isSubcontractor
          ? null
          : dto.commercialEmail?.trim() || null,
        domaine: isSubcontractor ? null : dto.domaine?.trim() || null,
        fonction: isSubcontractor ? dto.fonction?.trim() || null : null,
        firstName,
        lastName,
        phone: isSubcontractor ? dto.phone?.trim() || null : null,
        email: isSubcontractor ? dto.email?.trim() || null : null,
      },
      select: {
        id: true,
        name: true,
        type: true,
        companyName: true,
        commercialFirstName: true,
        commercialLastName: true,
        commercialPhone: true,
        commercialEmail: true,
        domaine: true,
        fonction: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
      },
    });
  }

  async delete(id: string, companyId: string) {
    const fournisseur = await this.prisma.fournisseur.findFirst({
      where: { id, companyId },
      select: {
        id: true,
        _count: { select: { depenses: true } },
        documents: { select: { objectKey: true } },
      },
    });
    if (!fournisseur) throw new NotFoundException('Fournisseur introuvable');
    if (fournisseur._count.depenses > 0) {
      throw new BadRequestException(
        'Ce contact est lié à une ou plusieurs dépenses et ne peut pas être supprimé',
      );
    }

    await this.prisma.fournisseur.delete({
      where: { id_companyId: { id, companyId } },
    });
    await Promise.all(
      fournisseur.documents.map(({ objectKey }) =>
        this.removeStoredObject(objectKey),
      ),
    );
    return { id };
  }

  async addDocument(
    id: string,
    companyId: string,
    type: FournisseurDocumentType,
    file: Express.Multer.File,
    customType?: string,
  ) {
    const fournisseur = await this.prisma.fournisseur.findFirst({
      where: { id, companyId, type: 'SOUS_TRAITANCE' },
      select: { id: true },
    });
    if (!fournisseur) throw new NotFoundException('Sous-traitant introuvable');

    const normalizedCustomType =
      type === 'AUTRE' ? customType?.trim() : undefined;
    if (type === 'AUTRE' && !normalizedCustomType) {
      throw new BadRequestException('Le type de document est obligatoire');
    }

    const storedFile = await this.documentStorage.upload(companyId, id, file);
    try {
      return await this.prisma.fournisseurDocument.create({
        data: {
          fournisseurId: id,
          companyId,
          type,
          customType: normalizedCustomType ?? null,
          fileName: storedFile.fileName,
          contentType: storedFile.contentType,
          objectKey: storedFile.objectKey,
        },
        select: {
          id: true,
          type: true,
          customType: true,
          fileName: true,
          uploadedAt: true,
        },
      });
    } catch (error) {
      await this.removeStoredObject(storedFile.objectKey);
      throw error;
    }
  }

  async updateDocument(
    fournisseurId: string,
    documentId: string,
    companyId: string,
    type: FournisseurDocumentType,
    customType: string | undefined,
    file?: Express.Multer.File,
  ) {
    const document = await this.prisma.fournisseurDocument.findFirst({
      where: { id: documentId, fournisseurId, companyId },
      select: { id: true, objectKey: true },
    });
    if (!document) throw new NotFoundException('Document introuvable');

    const normalizedCustomType =
      type === 'AUTRE' ? customType?.trim() : undefined;
    if (type === 'AUTRE' && !normalizedCustomType) {
      throw new BadRequestException('Le type de document est obligatoire');
    }

    const storedFile = file
      ? await this.documentStorage.upload(companyId, fournisseurId, file)
      : undefined;
    let updatedDocument: {
      id: string;
      type: FournisseurDocumentType;
      customType: string | null;
      fileName: string;
      uploadedAt: Date;
    };
    try {
      updatedDocument = await this.prisma.fournisseurDocument.update({
        where: { id: documentId, fournisseurId, companyId },
        data: {
          type,
          customType: normalizedCustomType ?? null,
          ...(storedFile
            ? {
                objectKey: storedFile.objectKey,
                contentType: storedFile.contentType,
                fileName: storedFile.fileName,
              }
            : {}),
        },
        select: {
          id: true,
          type: true,
          customType: true,
          fileName: true,
          uploadedAt: true,
        },
      });
    } catch (error) {
      if (storedFile) await this.removeStoredObject(storedFile.objectKey);
      throw error;
    }

    if (storedFile) await this.removeStoredObject(document.objectKey);
    return updatedDocument;
  }

  async deleteDocument(
    fournisseurId: string,
    documentId: string,
    companyId: string,
  ) {
    const document = await this.prisma.fournisseurDocument.findFirst({
      where: { id: documentId, fournisseurId, companyId },
      select: { id: true, objectKey: true },
    });
    if (!document) throw new NotFoundException('Document introuvable');

    const deleted = await this.prisma.fournisseurDocument.deleteMany({
      where: { id: documentId, fournisseurId, companyId },
    });
    if (deleted.count !== 1)
      throw new NotFoundException('Document introuvable');
    await this.removeStoredObject(document.objectKey);
    return { id: documentId };
  }

  private async removeStoredObject(objectKey: string) {
    try {
      await this.documentStorage.delete(objectKey);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Erreur inconnue';
      this.logger.error(
        `Impossible de supprimer l’objet S3 ${objectKey}: ${message}`,
      );
    }
  }
}
