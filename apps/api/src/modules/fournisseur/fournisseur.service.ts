import { Injectable, NotFoundException } from '@nestjs/common';
import type { FournisseurDocumentType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { FournisseurDocumentStorage } from './fournisseur-document.storage';
import type {
  CreateFournisseurDto,
  FournisseurType,
} from './dto/create-fournisseur.dto';

@Injectable()
export class FournisseurService {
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
        fonction: dto.fonction?.trim() || undefined,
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
        fonction: true,
        firstName: true,
        lastName: true,
        phone: true,
        email: true,
      },
    });
  }

  async addDocument(
    id: string,
    companyId: string,
    type: FournisseurDocumentType,
    file: Express.Multer.File,
  ) {
    const fournisseur = await this.prisma.fournisseur.findFirst({
      where: { id, companyId, type: 'SOUS_TRAITANCE' },
      select: { id: true },
    });
    if (!fournisseur) throw new NotFoundException('Sous-traitant introuvable');

    const storedFile = await this.documentStorage.upload(companyId, id, file);
    return this.prisma.fournisseurDocument.create({
      data: {
        fournisseurId: id,
        companyId,
        type,
        fileName: storedFile.fileName,
        contentType: storedFile.contentType,
        objectKey: storedFile.objectKey,
      },
      select: {
        id: true,
        type: true,
        fileName: true,
        uploadedAt: true,
      },
    });
  }
}
