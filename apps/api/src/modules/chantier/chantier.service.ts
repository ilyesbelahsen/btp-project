import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Chantier, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  calculateTaskPriceControl,
  type TaskPriceControl,
} from '../../common/task-price-control';
import {
  findValidatedTaskProgress,
  getAvancementMax,
} from '../../common/task-progress';
import { CreateChantierDto } from './dto/create-chantier.dto';
import { UpdateChantierDto } from './dto/update-chantier.dto';
import { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';

type ChantierWithTaskPrices = Chantier & {
  taches?: { prixVenduHT: number | null }[];
};

export type ChantierWithPrixVente = Chantier & TaskPriceControl;

type ChantierAffecteOuvrier = Pick<
  Chantier,
  'id' | 'name' | 'address' | 'status' | 'companyId' | 'startDate'
>;

@Injectable()
export class ChantierService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly plans: SubscriptionPlanService,
  ) {}

  // US-001 : marge visée = prix de vente - (budget total × coefficient)
  private withPrixVente(
    chantier: ChantierWithTaskPrices,
  ): ChantierWithPrixVente {
    const { taches = [], ...chantierData } = chantier;
    return {
      ...chantierData,
      ...calculateTaskPriceControl({ ...chantierData, taches }),
    };
  }

  async create(
    companyId: string,
    dto: CreateChantierDto,
  ): Promise<ChantierWithPrixVente> {
    return this.prisma.$transaction((transaction) =>
      this.createWithTachesInTransaction(transaction, companyId, dto, []),
    );
  }

  async createWithTachesInTransaction(
    transaction: Prisma.TransactionClient,
    companyId: string,
    dto: CreateChantierDto,
    taches: {
      libelle: string;
      prixVenduHT?: number;
      budgetMainOeuvre?: number;
      budgetMateriaux?: number;
    }[],
  ): Promise<ChantierWithPrixVente> {
    await this.plans.assertChantierCapacity(companyId, transaction);
    const chantier = await transaction.chantier.create({
      data: this.getCreateData(companyId, dto),
    });
    if (taches.length > 0) {
      await transaction.tacheChantier.createMany({
        data: taches.map((tache) => ({
          chantierId: chantier.id,
          companyId,
          libelle: tache.libelle,
          prixVenduHT: tache.prixVenduHT ?? null,
          budgetMainOeuvre: tache.budgetMainOeuvre ?? null,
          budgetMateriaux: tache.budgetMateriaux ?? null,
        })),
      });
    }
    return this.withPrixVente({
      ...chantier,
      taches: taches.map((tache) => ({
        prixVenduHT: tache.prixVenduHT ?? null,
      })),
    });
  }

  private getCreateData(companyId: string, dto: CreateChantierDto) {
    const retenueGarantieActive = dto.retenueGarantieActive ?? false;
    const tauxRetenueGarantie = this.validateRetention(
      retenueGarantieActive,
      dto.tauxRetenueGarantie,
    );
    const startDate = new Date(dto.startDate);
    const endDate = dto.endDate ? new Date(dto.endDate) : undefined;
    this.validateDateRange(startDate, endDate);
    return {
      name: dto.name,
      address: dto.address,
      client: dto.client,
      budgetMainOeuvre: dto.budgetMainOeuvre,
      budgetMateriaux: dto.budgetMateriaux,
      budget: dto.budgetMainOeuvre + dto.budgetMateriaux,
      marge:
        dto.prixVenteHT -
        (dto.budgetMainOeuvre + dto.budgetMateriaux) * dto.coefficient,
      coefficient: dto.coefficient,
      retenueGarantieActive,
      tauxRetenueGarantie,
      zoneCategorie: dto.zoneCategorie,
      startDate,
      endDate,
      companyId,
    };
  }

  async findAll(companyId: string): Promise<ChantierWithPrixVente[]> {
    const chantiers = await this.prisma.chantier.findMany({
      where: { companyId },
      orderBy: { startDate: 'desc' },
      include: { taches: { select: { prixVenduHT: true } } },
    });
    return chantiers.map((chantier) => this.withPrixVente(chantier));
  }

  async findAssignedByUser(
    userId: string,
    companyId: string,
    role: string,
  ): Promise<Array<ChantierWithPrixVente | ChantierAffecteOuvrier>> {
    if (role === 'OUVRIER') {
      return this.prisma.chantier.findMany({
        where: {
          companyId,
          status: 'EN_COURS',
          ouvriers: { some: { id: userId } },
        },
        orderBy: { startDate: 'desc' },
        select: {
          id: true,
          name: true,
          address: true,
          status: true,
          companyId: true,
          startDate: true,
        },
      });
    }

    const chantiers = await this.prisma.chantier.findMany({
      where: {
        companyId,
        conducteurs: { some: { id: userId } },
      },
      orderBy: { startDate: 'desc' },
      include: { taches: { select: { prixVenduHT: true } } },
    });
    return chantiers.map((chantier) => this.withPrixVente(chantier));
  }

  async findOne(
    id: string,
    companyId: string,
    userId?: string,
    role?: string,
  ): Promise<ChantierWithPrixVente> {
    const chantier = await this.prisma.chantier.findFirst({
      where: {
        id,
        companyId,
        ...(role === 'CONDUCTEUR' && {
          conducteurs: { some: { id: userId } },
        }),
      },
      include: { taches: { select: { prixVenduHT: true } } },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    return this.withPrixVente(chantier);
  }

  async getConducteursAffectes(chantierId: string, companyId: string) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
      include: {
        conducteurs: {
          where: { companyId },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    return chantier.conducteurs;
  }

  async assignConducteur(
    chantierId: string,
    userId: string,
    companyId: string,
  ) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    await this.ensureUserRole(userId, companyId, 'CONDUCTEUR');
    return this.prisma.chantier.update({
      where: { id: chantierId, companyId },
      data: { conducteurs: { connect: { id: userId } } },
      include: {
        conducteurs: {
          where: { companyId },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async removeConducteur(
    chantierId: string,
    userId: string,
    companyId: string,
  ) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    await this.ensureUserRole(userId, companyId, 'CONDUCTEUR');
    await this.prisma.chantier.update({
      where: { id: chantierId, companyId },
      data: { conducteurs: { disconnect: { id: userId } } },
    });
  }

  async getOuvriersAffectes(chantierId: string, companyId: string) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
      include: {
        ouvriers: {
          where: { companyId },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    return chantier.ouvriers;
  }

  async assignOuvrier(chantierId: string, userId: string, companyId: string) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');

    await this.ensureUserRole(userId, companyId, 'OUVRIER');

    return this.prisma.chantier.update({
      where: { id: chantierId, companyId },
      data: { ouvriers: { connect: { id: userId } } },
      include: {
        ouvriers: {
          where: { companyId },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async removeOuvrier(chantierId: string, userId: string, companyId: string) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    await this.ensureUserRole(userId, companyId, 'OUVRIER');

    const pointageEnCours = await this.prisma.pointage.findFirst({
      where: { chantierId, userId, companyId, status: 'EN_COURS' },
    });
    if (pointageEnCours) {
      throw new ConflictException(
        "L'ouvrier a un pointage en cours sur ce chantier",
      );
    }

    await this.prisma.chantier.update({
      where: { id: chantierId, companyId },
      data: { ouvriers: { disconnect: { id: userId } } },
    });
  }

  async terminer(
    id: string,
    companyId: string,
  ): Promise<ChantierWithPrixVente> {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id, companyId },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    if (chantier.status !== 'EN_COURS') {
      throw new BadRequestException(
        'Seul un chantier en cours peut être clôturé',
      );
    }

    const taches = await this.prisma.tacheChantier.findMany({
      where: { chantierId: id, companyId },
      select: { id: true, libelle: true },
    });
    if (taches.length === 0) {
      throw new BadRequestException(
        'Ajoutez au moins une tâche avant de clôturer le chantier',
      );
    }

    const [progressByTask, factureRetour] = await Promise.all([
      findValidatedTaskProgress(this.prisma, id, companyId),
      this.prisma.facture.findUnique({
        where: { chantierId: id },
        select: { id: true },
      }),
    ]);
    const avancementMax = getAvancementMax(
      chantier.retenueGarantieActive,
      chantier.tauxRetenueGarantie,
    );
    const tachesIncompletes = taches.filter(
      (tache) =>
        (factureRetour ? 100 : (progressByTask.get(tache.id) ?? 0)) <
        avancementMax,
    );
    if (tachesIncompletes.length > 0) {
      throw new BadRequestException(
        `Toutes les tâches doivent atteindre ${avancementMax}% avant la clôture du chantier`,
      );
    }

    const updated = await this.prisma.chantier.updateMany({
      where: { id, companyId, status: 'EN_COURS' },
      data: { status: 'TERMINE' },
    });
    if (updated.count === 0)
      throw new NotFoundException('Chantier introuvable');

    return this.findOne(id, companyId);
  }

  async update(
    id: string,
    companyId: string,
    dto: UpdateChantierDto,
  ): Promise<ChantierWithPrixVente> {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id, companyId },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    if (chantier.status !== 'EN_COURS') {
      throw new BadRequestException('Seul un chantier en cours est modifiable');
    }

    const startDate =
      dto.startDate === undefined
        ? chantier.startDate
        : new Date(dto.startDate);
    const endDate =
      dto.endDate === undefined
        ? chantier.endDate
        : dto.endDate === null
          ? null
          : new Date(dto.endDate);
    this.validateDateRange(startDate, endDate);

    const retenueGarantieActive =
      dto.retenueGarantieActive ?? chantier.retenueGarantieActive;
    const tauxRetenueGarantie = this.validateRetention(
      retenueGarantieActive,
      dto.tauxRetenueGarantie ?? chantier.tauxRetenueGarantie,
    );
    const retentionConfigurationChanged =
      retenueGarantieActive !== chantier.retenueGarantieActive ||
      tauxRetenueGarantie !== chantier.tauxRetenueGarantie;
    if (retentionConfigurationChanged) {
      const factureRetour = await this.prisma.facture.findUnique({
        where: { chantierId: id },
        select: { id: true },
      });
      if (factureRetour) {
        throw new ConflictException(
          'La retenue de garantie ne peut plus être modifiée après établissement de sa facture',
        );
      }
      const progressByTask = await findValidatedTaskProgress(
        this.prisma,
        id,
        companyId,
      );
      const avancementMax = getAvancementMax(
        retenueGarantieActive,
        tauxRetenueGarantie,
      );
      if (
        [...progressByTask.values()].some(
          (progress) => progress > avancementMax,
        )
      ) {
        throw new BadRequestException(
          `Le plafond de ${avancementMax}% est inférieur à l'avancement déjà validé`,
        );
      }
    }
    const venteModifiee =
      dto.budgetMainOeuvre !== undefined ||
      dto.budgetMateriaux !== undefined ||
      dto.coefficient !== undefined ||
      dto.prixVenteHT !== undefined;
    if (venteModifiee) {
      const factureRetour = await this.prisma.facture.findUnique({
        where: { chantierId: id },
        select: { id: true },
      });
      if (factureRetour) {
        throw new ConflictException(
          'Le prix de vente ne peut plus être modifié après établissement de la facture de retour',
        );
      }
    }

    // US-001 : la marge est recalculée à partir des valeurs économiques effectives
    const budgetMainOeuvre = dto.budgetMainOeuvre ?? chantier.budgetMainOeuvre;
    const budgetMateriaux = dto.budgetMateriaux ?? chantier.budgetMateriaux;
    const coefficient = dto.coefficient ?? chantier.coefficient;
    const prixVenteHT =
      dto.prixVenteHT ?? this.withPrixVente(chantier).prixVenteHT;
    const budgetModifie =
      dto.budgetMainOeuvre !== undefined || dto.budgetMateriaux !== undefined;

    const updated = await this.prisma.chantier.updateMany({
      where: { id, companyId, status: 'EN_COURS' },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.client !== undefined && { client: dto.client }),
        ...(dto.budgetMainOeuvre !== undefined && {
          budgetMainOeuvre: dto.budgetMainOeuvre,
        }),
        ...(dto.budgetMateriaux !== undefined && {
          budgetMateriaux: dto.budgetMateriaux,
        }),
        ...(budgetModifie && {
          budget: (budgetMainOeuvre ?? 0) + (budgetMateriaux ?? 0),
        }),
        ...(dto.coefficient !== undefined && { coefficient: dto.coefficient }),
        ...(retentionConfigurationChanged && {
          retenueGarantieActive,
          tauxRetenueGarantie,
        }),
        ...((dto.prixVenteHT !== undefined ||
          dto.coefficient !== undefined ||
          budgetModifie) && {
          marge:
            prixVenteHT -
            ((budgetMainOeuvre ?? 0) + (budgetMateriaux ?? 0)) * coefficient,
        }),
        ...(dto.zoneCategorie !== undefined && {
          zoneCategorie: dto.zoneCategorie,
        }),
        ...(dto.startDate !== undefined && { startDate }),
        ...(dto.endDate !== undefined && { endDate }),
      },
    });
    if (updated.count === 0)
      throw new NotFoundException('Chantier introuvable');

    return this.findOne(id, companyId);
  }

  async remove(id: string, companyId: string): Promise<void> {
    try {
      await this.prisma.$transaction(async (transaction) => {
        const chantier = await transaction.chantier.findFirst({
          where: { id, companyId },
          select: { id: true },
        });
        if (!chantier) throw new NotFoundException('Chantier introuvable');

        const pointageBloquant = await transaction.pointage.findFirst({
          where: {
            chantierId: id,
            companyId,
            status: { in: ['EN_COURS', 'VALIDE'] },
          },
          select: { status: true },
        });
        if (pointageBloquant?.status === 'VALIDE') {
          throw new ConflictException(
            'Impossible de supprimer : des pointages validés sont associés à ce chantier',
          );
        }
        if (pointageBloquant) {
          throw new ConflictException(
            'Impossible de supprimer : un pointage est en cours sur ce chantier',
          );
        }

        const [noteFrais, situation, facture] = await Promise.all([
          transaction.noteFrais.findFirst({
            where: { chantierId: id, companyId },
            select: { id: true },
          }),
          transaction.situation.findFirst({
            where: { chantierId: id, companyId },
            select: { id: true },
          }),
          transaction.facture.findFirst({
            where: { chantierId: id, companyId },
            select: { id: true },
          }),
        ]);
        if (noteFrais || situation || facture) {
          throw new ConflictException(
            'Impossible de supprimer : des données financières sont associées à ce chantier',
          );
        }

        await transaction.depense.deleteMany({
          where: { chantierId: id, companyId },
        });
        await transaction.pointage.deleteMany({
          where: {
            chantierId: id,
            companyId,
            status: { in: ['TERMINE', 'SOUMIS', 'REJETE'] },
          },
        });

        const deleted = await transaction.chantier.deleteMany({
          where: { id, companyId },
        });
        if (deleted.count !== 1) {
          throw new NotFoundException('Chantier introuvable');
        }
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new ConflictException(
          'Impossible de supprimer : des ressources sont associées à ce chantier',
        );
      }
      throw error;
    }
  }

  private validateRetention(active: boolean, rate: number | undefined) {
    if (!active) return 0;
    if (rate === undefined || rate <= 0 || rate >= 100) {
      throw new BadRequestException(
        'Le pourcentage de retenue doit être compris entre 0,01 et 99,99',
      );
    }
    return rate;
  }

  private validateDateRange(startDate: Date, endDate: Date | null | undefined) {
    if (
      !Number.isFinite(startDate.getTime()) ||
      (endDate !== null &&
        endDate !== undefined &&
        !Number.isFinite(endDate.getTime())) ||
      (endDate !== null &&
        endDate !== undefined &&
        endDate.getTime() < startDate.getTime())
    ) {
      throw new BadRequestException(
        'La date de fin doit être postérieure ou égale à la date de début',
      );
    }
  }

  private async ensureUserRole(
    userId: string,
    companyId: string,
    role: 'OUVRIER' | 'CONDUCTEUR',
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, companyId, role },
      select: { id: true },
    });
    if (!user) {
      throw new NotFoundException(
        role === 'OUVRIER' ? 'Ouvrier introuvable' : 'Conducteur introuvable',
      );
    }
  }
}
