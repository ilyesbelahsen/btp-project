import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SaveTachesDevisDto } from './dto/save-taches-devis.dto';
import { TacheDto } from './dto/tache.dto';
import { UpdateTacheDto } from './dto/update-tache.dto';

@Injectable()
export class TacheChantierService {
  constructor(private readonly prisma: PrismaService) {}

  async findByChantier(
    chantierId: string,
    companyId: string,
    userId: string,
    userRole: string,
  ) {
    const chantier = await this.prisma.chantier.findFirst({
      where: {
        id: chantierId,
        companyId,
        ...(userRole === 'CONDUCTEUR' && {
          conducteurs: { some: { id: userId } },
        }),
        ...(userRole === 'OUVRIER' && {
          status: 'EN_COURS',
          ouvriers: { some: { id: userId } },
        }),
      },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');

    if (userRole === 'OUVRIER') {
      const tasks = await this.prisma.tacheChantier.findMany({
        where: { chantierId, companyId },
        orderBy: { createdAt: 'asc' },
        select: { id: true, libelle: true },
      });
      return tasks.map((task) => ({
        ...task,
        prixVenduHT: null,
        budgetMainOeuvre: null,
        budgetMateriaux: null,
      }));
    }

    return this.prisma.tacheChantier.findMany({
      where: { chantierId, companyId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async saveBatch(
    chantierId: string,
    companyId: string,
    dto: SaveTachesDevisDto,
  ) {
    return this.withSerializableMutation(async (transaction) => {
      const chantier = await transaction.chantier.findFirst({
        where: { id: chantierId, companyId },
        select: { id: true },
      });
      if (!chantier) throw new NotFoundException('Chantier introuvable');
      await this.assertNotFinalized(transaction, chantierId, companyId);
      await this.assertTasksNotReferenced(transaction, {
        chantierId,
        companyId,
      });

      await transaction.tacheChantier.deleteMany({
        where: { chantierId, companyId },
      });

      return transaction.tacheChantier.createMany({
        data: dto.taches.map((tache) => ({
          chantierId,
          companyId,
          ...this.toTaskData(tache),
        })),
      });
    });
  }

  async create(
    chantierId: string,
    companyId: string,
    dto: TacheDto,
    userId: string,
    userRole: string,
  ) {
    const chantier = await this.prisma.chantier.findFirst({
      where: {
        id: chantierId,
        companyId,
        ...(userRole === 'CONDUCTEUR' && {
          conducteurs: { some: { id: userId } },
        }),
      },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    await this.assertNotFinalized(this.prisma, chantierId, companyId);

    return this.prisma.tacheChantier.create({
      data: {
        chantierId,
        companyId,
        ...this.toTaskData(dto),
      },
    });
  }

  async addManyInTransaction(
    transaction: Prisma.TransactionClient,
    chantierId: string,
    companyId: string,
    taches: TacheDto[],
    userId: string,
    userRole: string,
  ) {
    const chantier = await transaction.chantier.findFirst({
      where: {
        id: chantierId,
        companyId,
        ...(userRole === 'CONDUCTEUR' && {
          conducteurs: { some: { id: userId } },
        }),
      },
      select: { id: true },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    await this.assertNotFinalized(transaction, chantierId, companyId);

    return transaction.tacheChantier.createMany({
      data: taches.map((tache) => ({
        chantierId,
        companyId,
        ...this.toTaskData(tache),
      })),
    });
  }

  async update(
    tacheId: string,
    chantierId: string,
    companyId: string,
    dto: UpdateTacheDto,
  ) {
    const tache = await this.prisma.tacheChantier.findUnique({
      where: { id: tacheId, chantierId, companyId },
    });
    if (!tache) throw new NotFoundException('Tâche introuvable');
    await this.assertNotFinalized(this.prisma, chantierId, companyId);

    const updated = await this.prisma.tacheChantier.updateMany({
      where: { id: tacheId, chantierId, companyId },
      data: {
        ...(dto.libelle !== undefined && { libelle: dto.libelle }),
        ...(dto.prixVenduHT !== undefined && { prixVenduHT: dto.prixVenduHT }),
        ...(dto.budgetMainOeuvre !== undefined && {
          budgetMainOeuvre: dto.budgetMainOeuvre,
        }),
        ...(dto.budgetMateriaux !== undefined && {
          budgetMateriaux: dto.budgetMateriaux,
        }),
      },
    });

    if (updated.count === 0) throw new NotFoundException('Tâche introuvable');
    return this.prisma.tacheChantier.findUniqueOrThrow({
      where: { id: tacheId, chantierId, companyId },
    });
  }

  async remove(tacheId: string, chantierId: string, companyId: string) {
    await this.withSerializableMutation(async (transaction) => {
      const tache = await transaction.tacheChantier.findUnique({
        where: { id: tacheId, chantierId, companyId },
        select: { id: true },
      });
      if (!tache) throw new NotFoundException('Tâche introuvable');
      await this.assertNotFinalized(transaction, chantierId, companyId);
      await this.assertTasksNotReferenced(transaction, {
        id: tacheId,
        chantierId,
        companyId,
      });

      const deleted = await transaction.tacheChantier.deleteMany({
        where: { id: tacheId, chantierId, companyId },
      });
      if (deleted.count === 0) throw new NotFoundException('Tâche introuvable');
    });
  }

  private async assertTasksNotReferenced(
    transaction: Pick<Prisma.TransactionClient, 'tacheChantier'>,
    where: Prisma.TacheChantierWhereInput,
  ) {
    const referencedTask = await transaction.tacheChantier.findFirst({
      where: {
        ...where,
        OR: [
          { depenses: { some: {} } },
          { repartitions: { some: {} } },
          { lignesSituation: { some: {} } },
        ],
      },
      select: { id: true },
    });

    if (referencedTask) {
      throw new ConflictException(
        'Une tâche utilisée par des dépenses, pointages ou situations ne peut pas être supprimée',
      );
    }
  }

  private async withSerializableMutation<T>(
    operation: (transaction: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.prisma.$transaction(operation, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(
          'Les tâches ont été modifiées simultanément, veuillez réessayer',
        );
      }
      throw error;
    }
  }

  private async assertNotFinalized(
    prisma: Pick<Prisma.TransactionClient, 'facture'>,
    chantierId: string,
    companyId: string,
  ) {
    const factureRetour = await prisma.facture.findFirst({
      where: {
        chantierId,
        companyId,
        type: 'RETOUR_GARANTIE',
      },
      select: { id: true },
    });
    if (factureRetour) {
      throw new ConflictException(
        'Les tâches ne peuvent plus être modifiées après établissement de la facture de retour',
      );
    }
  }

  private toTaskData(tache: TacheDto) {
    return {
      libelle: tache.libelle,
      prixVenduHT: tache.prixVenduHT ?? null,
      budgetMainOeuvre: tache.budgetMainOeuvre ?? null,
      budgetMateriaux: tache.budgetMateriaux ?? null,
    };
  }
}
