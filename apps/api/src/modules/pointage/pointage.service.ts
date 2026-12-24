import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StartPointageDto } from './dto/start-pointage.dto';
import { SaveTachesDto } from './dto/save-taches.dto';
import { SaveRepartitionDto } from './dto/save-repartition.dto';
import { SoumettrePointageDto } from './dto/soumettre-pointage.dto';
import { HistoriqueQueryDto } from './dto/historique-query.dto';
import { FindPointagesQueryDto } from './dto/find-pointages-query.dto';
import { CorrigerPointageDto } from './dto/corriger-pointage.dto';
import { ValiderBatchDto } from './dto/valider-batch.dto';
import { RejeterPointageDto } from './dto/rejeter-pointage.dto';
import { TACHE_TYPES } from './tache-types.constants';
import { durationMinutes } from '../../common/precision';

const LEGACY_TASK_TYPES = new Set<string>(TACHE_TYPES);

function utcMonthRange(mois: string) {
  const [year, month] = mois.split('-').map(Number);
  return {
    gte: new Date(Date.UTC(year, month - 1, 1)),
    lt: new Date(Date.UTC(year, month, 1)),
  };
}

@Injectable()
export class PointageService {
  constructor(private readonly prisma: PrismaService) {}

  async startPointage(
    userId: string,
    companyId: string,
    dto: StartPointageDto,
  ) {
    const startTime = new Date();
    const { startOfDay, startOfNextDay } = this.utcDayRange(startTime);

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          // BR-020 : le chantier doit être actif et affecté à l ouvrier courant.
          const chantier = await transaction.chantier.findFirst({
            where: {
              id: dto.chantierId,
              companyId,
              status: 'EN_COURS',
              ouvriers: { some: { id: userId } },
            },
          });

          if (!chantier) {
            throw new NotFoundException(
              'Chantier introuvable ou non autorisé. Sélectionnez un chantier actif qui vous est affecté.',
            );
          }

          const existing = await transaction.pointage.findFirst({
            where: {
              userId,
              companyId,
              status: 'EN_COURS',
              startTime: { gte: startOfDay, lt: startOfNextDay },
            },
            select: { id: true },
          });

          if (existing) {
            throw new ConflictException(
              'Un pointage est déjà en cours pour ce jour',
            );
          }

          return transaction.pointage.create({
            data: {
              userId,
              chantierId: dto.chantierId,
              companyId,
              startTime,
              status: 'EN_COURS',
            },
            include: { chantier: { select: { id: true, name: true } } },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (this.isSerializationConflict(error)) {
        throw new ConflictException(
          'Un pointage est déjà en cours ou a été modifié simultanément',
        );
      }
      throw error;
    }
  }

  async stopPointage(id: string, userId: string, companyId: string) {
    const pointage = await this.prisma.pointage.findUnique({
      where: { id, companyId },
    });

    if (!pointage) {
      throw new NotFoundException('Pointage introuvable');
    }

    if (pointage.userId !== userId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas terminer le pointage d une autre personne',
      );
    }

    if (pointage.status !== 'EN_COURS') {
      throw new ConflictException('Ce pointage n est pas en cours');
    }

    // BR-007 : horodatage UTC côté serveur
    const endTime = new Date();
    // BR-009 : calcul durée côté API
    const totalMinutes = Math.max(
      0,
      Math.round((endTime.getTime() - pointage.startTime.getTime()) / 60_000),
    );
    const totalHours = totalMinutes / 60;

    const updated = await this.prisma.pointage.updateMany({
      where: { id, userId, companyId, status: 'EN_COURS' },
      data: {
        endTime,
        totalMinutes,
        totalHours,
        status: 'TERMINE',
      },
    });

    if (updated.count === 0) {
      throw new ConflictException('Ce pointage a déjà été modifié');
    }

    return this.prisma.pointage.findUniqueOrThrow({
      where: { id, companyId },
      include: { chantier: { select: { id: true, name: true } } },
    });
  }

  async cancelPointage(id: string, userId: string, companyId: string) {
    const deleted = await this.prisma.pointage.deleteMany({
      where: { id, userId, companyId, status: 'EN_COURS' },
    });

    if (deleted.count === 0) {
      throw new ConflictException('Seul un pointage en cours peut être annulé');
    }
  }

  findTodayActive(userId: string, companyId: string) {
    const { startOfDay, startOfNextDay } = this.utcDayRange();

    return this.prisma.pointage.findFirst({
      where: {
        userId,
        companyId,
        status: 'EN_COURS',
        startTime: { gte: startOfDay, lt: startOfNextDay },
      },
      include: { chantier: { select: { id: true, name: true } } },
    });
  }

  getTypesTaches() {
    return TACHE_TYPES;
  }

  async saveTaches(
    id: string,
    userId: string,
    companyId: string,
    dto: SaveTachesDto,
  ) {
    const pointage = await this.prisma.pointage.findUnique({
      where: { id, companyId },
    });

    if (!pointage) {
      throw new NotFoundException('Pointage introuvable');
    }

    if (pointage.userId !== userId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas modifier le pointage d une autre personne',
      );
    }
    if (!['EN_COURS', 'TERMINE'].includes(pointage.status)) {
      throw new ConflictException(
        'Les tâches ne peuvent plus être modifiées pour ce pointage',
      );
    }

    const taches = await this.prisma.tacheChantier.findMany({
      where: {
        id: { in: dto.taches },
        chantierId: pointage.chantierId,
        companyId,
      },
      select: { id: true },
    });
    if (taches.length !== dto.taches.length) {
      throw new BadRequestException(
        'Une tâche sélectionnée ne appartient pas à ce chantier',
      );
    }

    const updated = await this.prisma.pointage.updateMany({
      where: {
        id,
        companyId,
        userId,
        status: { in: ['EN_COURS', 'TERMINE'] },
      },
      data: { taches: dto.taches },
    });

    if (updated.count === 0) {
      throw new ConflictException(
        'Les tâches ne peuvent plus être modifiées pour ce pointage',
      );
    }

    return this.prisma.pointage.findUniqueOrThrow({
      where: { id, companyId },
      select: { id: true, taches: true },
    });
  }

  async saveRepartition(
    id: string,
    userId: string,
    companyId: string,
    dto: SaveRepartitionDto,
  ) {
    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const pointage = await transaction.pointage.findFirst({
            where: { id, userId, companyId },
            select: {
              id: true,
              chantierId: true,
              totalMinutes: true,
              totalHours: true,
              status: true,
            },
          });

          if (!pointage) throw new NotFoundException('Pointage introuvable');
          if (
            durationMinutes(pointage) <= 0 ||
            pointage.status === 'EN_COURS'
          ) {
            throw new BadRequestException(
              'La répartition est disponible lorsque le pointage est terminé',
            );
          }
          if (!['TERMINE', 'REJETE'].includes(pointage.status)) {
            throw new ConflictException(
              'La répartition ne peut plus être modifiée pour ce pointage',
            );
          }

          const taskIds = dto.repartitions.map((item) => item.tacheId);
          if (new Set(taskIds).size !== taskIds.length) {
            throw new BadRequestException(
              'Une tâche ne peut être ventilée qu une fois',
            );
          }

          const tasks = await transaction.tacheChantier.findMany({
            where: {
              id: { in: taskIds },
              chantierId: pointage.chantierId,
              companyId,
            },
            select: { id: true },
          });
          if (tasks.length !== taskIds.length) {
            throw new BadRequestException(
              'Une tâche ne correspond pas au chantier',
            );
          }

          const requestedMinutes = dto.repartitions.reduce(
            (total, item) => total + item.minutes,
            0,
          );
          const actualMinutes = durationMinutes(pointage);
          if (requestedMinutes !== actualMinutes) {
            throw new BadRequestException(
              `La ventilation doit totaliser ${actualMinutes} minutes`,
            );
          }

          await transaction.pointageTache.deleteMany({
            where: { pointageId: id, companyId },
          });
          await transaction.pointageTache.createMany({
            data: dto.repartitions.map((item) => ({
              pointageId: id,
              tacheId: item.tacheId,
              companyId,
              minutes: item.minutes,
            })),
          });

          return transaction.pointageTache.findMany({
            where: { pointageId: id, companyId },
            select: { tacheId: true, minutes: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (this.isSerializationConflict(error)) {
        throw new ConflictException(
          'Le pointage a été modifié simultanément, veuillez réessayer',
        );
      }
      throw error;
    }
  }

  async soumettrePointage(
    id: string,
    userId: string,
    companyId: string,
    dto: SoumettrePointageDto = {},
  ) {
    const pointage = await this.prisma.pointage.findUnique({
      where: { id, companyId },
    });

    if (!pointage) {
      throw new NotFoundException('Pointage introuvable');
    }
    if (pointage.userId !== userId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas soumettre le pointage d une autre personne',
      );
    }
    if (!['TERMINE', 'REJETE'].includes(pointage.status)) {
      throw new ConflictException(
        'Seul un pointage terminé ou rejeté peut être soumis',
      );
    }

    const updated = await this.prisma.pointage.updateMany({
      where: { id, companyId, userId, status: { in: ['TERMINE', 'REJETE'] } },
      data: {
        status: 'SOUMIS',
        rejectionReason: null,
        ...(dto.comment !== undefined ? { comment: dto.comment } : {}),
      },
    });

    if (updated.count === 0) {
      throw new ConflictException('Le pointage ne peut plus être soumis');
    }

    return this.prisma.pointage.findUniqueOrThrow({
      where: { id, companyId },
      include: { chantier: { select: { id: true, name: true } } },
    });
  }

  async rejeterPointage(
    id: string,
    companyId: string,
    dto: RejeterPointageDto,
  ) {
    const pointage = await this.prisma.pointage.findFirst({
      where: { id, companyId },
    });

    if (!pointage) throw new NotFoundException('Pointage introuvable');
    if (pointage.status !== 'SOUMIS') {
      throw new ConflictException('Seul un pointage soumis peut être rejeté');
    }

    const updated = await this.prisma.pointage.updateMany({
      where: { id, companyId, status: 'SOUMIS' },
      data: { status: 'REJETE', rejectionReason: dto.reason },
    });

    if (updated.count === 0) {
      throw new ConflictException('Le pointage ne peut plus être rejeté');
    }

    return this.prisma.pointage.findUniqueOrThrow({
      where: { id, companyId },
      include: { chantier: { select: { id: true, name: true } } },
    });
  }

  async corrigerEtResoumettre(
    id: string,
    userId: string,
    companyId: string,
    dto: CorrigerPointageDto,
  ) {
    const pointage = await this.prisma.pointage.findUnique({
      where: { id, companyId },
    });

    if (!pointage) {
      throw new NotFoundException('Pointage introuvable');
    }
    if (pointage.userId !== userId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas corriger le pointage d une autre personne',
      );
    }
    if (pointage.status !== 'REJETE') {
      throw new ConflictException('Seul un pointage rejeté peut être corrigé');
    }
    if (dto.taches !== undefined) {
      await this.assertTachesForChantier(
        dto.taches,
        pointage.chantierId,
        companyId,
      );
    }

    const newStart = dto.startTime
      ? new Date(dto.startTime)
      : pointage.startTime;
    const newEnd = dto.endTime ? new Date(dto.endTime) : pointage.endTime;
    const totalMinutes = newEnd
      ? Math.max(
          0,
          Math.round((newEnd.getTime() - newStart.getTime()) / 60_000),
        )
      : (pointage.totalMinutes ??
        (pointage.totalHours === null
          ? null
          : Math.round(pointage.totalHours * 60)));
    const totalHours = totalMinutes === null ? null : totalMinutes / 60;

    const updated = await this.prisma.pointage.updateMany({
      where: { id, companyId, userId, status: 'REJETE' },
      data: {
        startTime: newStart,
        endTime: newEnd,
        totalMinutes,
        totalHours,
        ...(dto.taches !== undefined && { taches: dto.taches }),
        status: 'SOUMIS',
        rejectionReason: null,
        correctedAt: new Date(),
        correctedById: userId,
      },
    });

    if (updated.count === 0) {
      throw new ConflictException('Le pointage ne peut plus être corrigé');
    }

    return this.prisma.pointage.findUniqueOrThrow({
      where: { id, companyId },
      include: { chantier: { select: { id: true, name: true } } },
    });
  }

  async findHistorique(
    userId: string,
    companyId: string,
    query: HistoriqueQueryDto,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    // Filtre optionnel par mois (CA4)
    const dateFilter = query.mois ? utcMonthRange(query.mois) : undefined;

    const where = {
      userId,
      companyId,
      ...(dateFilter ? { startTime: dateFilter } : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.pointage.findMany({
        where,
        orderBy: { startTime: 'desc' }, // CA3
        skip,
        take: limit,
        include: { chantier: { select: { id: true, name: true } } },
      }),
      this.prisma.pointage.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findMesStats(userId: string, companyId: string, mois?: string) {
    const now = new Date();
    const dateFilter = utcMonthRange(
      mois ??
        `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`,
    );

    // BR-018 : isolation userId + companyId ; BR-020 : calcul côté API
    const pointages = await this.prisma.pointage.findMany({
      where: {
        userId,
        companyId,
        status: { in: ['TERMINE', 'VALIDE'] },
        startTime: dateFilter,
      },
      select: { startTime: true, totalMinutes: true, totalHours: true },
      orderBy: { startTime: 'desc' },
    });

    const totalMinutes = pointages.reduce(
      (acc, pointage) =>
        acc +
        (pointage.totalMinutes ??
          (pointage.totalHours == null
            ? 0
            : Math.round(pointage.totalHours * 60))),
      0,
    );
    const totalHeures = totalMinutes / 60;

    const joursSet = new Set(
      pointages.map((p) => p.startTime.toISOString().split('T')[0]),
    );

    const dernierPointage = pointages[0]?.startTime ?? null;

    return {
      totalHeures,
      totalJours: joursSet.size,
      dernierPointage,
      mois:
        mois ??
        `${dateFilter.gte.getUTCFullYear()}-${String(dateFilter.gte.getUTCMonth() + 1).padStart(2, '0')}`,
    };
  }

  // CA1-CA4 : liste paginée pour le patron avec filtres optionnels
  async findAllForPatron(companyId: string, filters: FindPointagesQueryDto) {
    const where: Prisma.PointageWhereInput = { companyId };
    if (filters.userId) where.userId = filters.userId;
    if (filters.chantierId) where.chantierId = filters.chantierId;
    if (filters.status) where.status = filters.status;
    if (filters.dateFrom || filters.dateTo) {
      where.startTime = {
        ...(filters.dateFrom && { gte: new Date(filters.dateFrom) }),
        ...(filters.dateTo && {
          lte: new Date(filters.dateTo + 'T23:59:59.999Z'),
        }),
      };
    }

    const pointages = await this.prisma.pointage.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
        chantier: {
          select: {
            id: true,
            name: true,
            taches: {
              where: { companyId },
              select: { id: true, libelle: true },
            },
          },
        },
      },
      orderBy: { startTime: 'desc' },
    });

    return pointages.map(({ chantier, ...pointage }) => {
      const taskLabels = new Map(
        chantier.taches.map((tache) => [tache.id, tache.libelle]),
      );
      return {
        ...pointage,
        tachesLibelles: pointage.taches.map(
          (tacheId) => taskLabels.get(tacheId) ?? tacheId,
        ),
        chantier: { id: chantier.id, name: chantier.name },
      };
    });
  }

  async corrigerPointage(
    id: string,
    companyId: string,
    correctedById: string,
    dto: CorrigerPointageDto,
  ) {
    const pointage = await this.prisma.pointage.findFirst({
      where: { id, companyId },
    });
    if (!pointage) throw new NotFoundException('Pointage introuvable');

    // CA4 : un pointage validé ne peut pas être modifié
    if (pointage.status === 'VALIDE') {
      throw new ConflictException(
        'Un pointage validé ne peut pas être modifié',
      );
    }
    if (dto.taches !== undefined) {
      await this.assertTachesForChantier(
        dto.taches,
        pointage.chantierId,
        companyId,
      );
    }

    const newStart = dto.startTime
      ? new Date(dto.startTime)
      : pointage.startTime;
    const newEnd =
      dto.endTime !== undefined
        ? dto.endTime
          ? new Date(dto.endTime)
          : null
        : pointage.endTime;

    // Recalcul automatique de totalHours si les heures changent
    const totalMinutes = newEnd
      ? Math.max(
          0,
          Math.round((newEnd.getTime() - newStart.getTime()) / 60_000),
        )
      : null;
    const totalHours = totalMinutes === null ? null : totalMinutes / 60;

    const updated = await this.prisma.pointage.updateMany({
      where: { id, companyId, status: { not: 'VALIDE' } },
      data: {
        startTime: newStart,
        endTime: newEnd,
        totalMinutes,
        totalHours,
        ...(dto.taches !== undefined && { taches: dto.taches }),
        // CA3 : traçabilité de la correction
        correctedAt: new Date(),
        correctedById,
      },
    });

    if (updated.count === 0) {
      throw new ConflictException('Le pointage a été validé simultanément');
    }

    return this.prisma.pointage.findUniqueOrThrow({
      where: { id, companyId },
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
        chantier: { select: { id: true, name: true } },
      },
    });
  }

  async validerPointage(id: string, companyId: string) {
    const pointage = await this.prisma.pointage.findFirst({
      where: { id, companyId },
    });
    if (!pointage) throw new NotFoundException('Pointage introuvable');
    // Idempotent : déjà validé
    if (pointage.status === 'VALIDE') return pointage;
    if (pointage.status !== 'SOUMIS') {
      throw new ConflictException('Seul un pointage soumis peut être validé');
    }

    const updated = await this.prisma.pointage.updateMany({
      where: { id, companyId, status: 'SOUMIS' },
      data: { status: 'VALIDE' },
    });

    if (updated.count === 0) {
      throw new NotFoundException('Pointage introuvable ou non terminable');
    }

    return this.prisma.pointage.findUniqueOrThrow({
      where: { id, companyId },
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
        chantier: { select: { id: true, name: true } },
      },
    });
  }

  async validerBatch(dto: ValiderBatchDto, companyId: string) {
    const result = await this.prisma.pointage.updateMany({
      where: { id: { in: dto.ids }, companyId, status: 'SOUMIS' },
      data: { status: 'VALIDE' },
    });
    return { validated: result.count };
  }

  private utcDayRange(referenceDate = new Date()) {
    const startOfDay = new Date(referenceDate);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const startOfNextDay = new Date(startOfDay);
    startOfNextDay.setUTCDate(startOfNextDay.getUTCDate() + 1);
    return { startOfDay, startOfNextDay };
  }

  private isSerializationConflict(error: unknown) {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2034'
    );
  }

  private async assertTachesForChantier(
    taches: string[],
    chantierId: string,
    companyId: string,
  ) {
    const taskIds = taches.filter((tache) => !LEGACY_TASK_TYPES.has(tache));
    if (taskIds.length === 0) return;

    const chantierTasks = await this.prisma.tacheChantier.findMany({
      where: { id: { in: taskIds }, chantierId, companyId },
      select: { id: true },
    });
    if (chantierTasks.length !== taskIds.length) {
      throw new BadRequestException(
        'Une tâche sélectionnée ne correspond pas à ce chantier',
      );
    }
  }
}
