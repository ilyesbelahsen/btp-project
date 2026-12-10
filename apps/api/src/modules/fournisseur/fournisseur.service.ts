import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type {
  CreateFournisseurDto,
  FournisseurType,
} from './dto/create-fournisseur.dto';

@Injectable()
export class FournisseurService {
  constructor(private readonly prisma: PrismaService) {}

  findByType(companyId: string, type: FournisseurType) {
    return this.prisma.fournisseur.findMany({
      where: { companyId, type },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, type: true },
    });
  }

  async findOne(id: string, companyId: string) {
    const fournisseur = await this.prisma.fournisseur.findFirst({
      where: { id, companyId },
      select: { id: true, name: true, type: true },
    });
    if (!fournisseur) throw new NotFoundException('Fournisseur introuvable');
    return fournisseur;
  }

  create(companyId: string, dto: CreateFournisseurDto) {
    return this.prisma.fournisseur.create({
      data: {
        companyId,
        name: dto.name.trim(),
        type: dto.type,
      },
      select: { id: true, name: true, type: true },
    });
  }
}
