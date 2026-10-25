import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FactureStatut, Prisma, SituationStatut } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEncaissementDto } from './dto/create-encaissement.dto';
import { CreateFactureDto } from './dto/create-facture.dto';
import {
  CreateSituationDto,
  SituationLigneDto,
} from './dto/create-situation.dto';
import { UpdateFactureStatutDto } from './dto/update-facture-statut.dto';
import { UpdateSituationDto } from './dto/update-situation.dto';

const situationInclude = {
  lignes: { include: { tache: { select: { libelle: true } } } },
  facture: { include: { encaissements: true } },
} satisfies Prisma.SituationInclude;

type SituationWithDetails = Prisma.SituationGetPayload<{
  include: typeof situationInclude;
}>;

@Injectable()
export class FacturationService {
  constructor(private readonly prisma: PrismaService) {}

  async findByChantier(
    chantierId: string,
    companyId: string,
    userId: string,
    userRole: string,
  ) {
    await this.assertChantierAccess(chantierId, companyId, userId, userRole);
    const situations = await this.prisma.situation.findMany({
      where: { chantierId, companyId },
      include: situationInclude,
      orderBy: { periode: 'desc' },
    });
    return situations.map((situation) => this.toResponse(situation));
  }

  async findOne(
    id: string,
    companyId: string,
    userId: string,
    userRole: string,
  ) {
    const situation = await this.prisma.situation.findFirst({
      where: { id, companyId },
      include: situationInclude,
    });
    if (!situation) throw new NotFoundException('Situation introuvable');
    await this.assertChantierAccess(
      situation.chantierId,
      companyId,
      userId,
      userRole,
    );
    return this.toResponse(situation);
  }

  async create(
    chantierId: string,
    companyId: string,
    userId: string,
    userRole: string,
    dto: CreateSituationDto,
  ) {
    await this.assertChantierAccess(chantierId, companyId, userId, userRole);
    const periode = this.parsePeriod(dto.periode);
    const existing = await this.prisma.situation.findFirst({
      where: { chantierId, companyId, periode },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(
        'Une situation existe déjà pour cette période',
      );
    }

    const lignes = await this.calculateLines(
      chantierId,
      companyId,
      periode,
      dto.lignes,
    );
    const situation = await this.prisma.situation.create({
      data: {
        chantierId,
        companyId,
        periode,
        createdById: userId,
        commentaire: dto.commentaire?.trim() || null,
        lignes: { create: lignes },
      },
      include: situationInclude,
    });
    return this.toResponse(situation);
  }

  async update(
    id: string,
    companyId: string,
    userId: string,
    userRole: string,
    dto: UpdateSituationDto,
  ) {
    const situation = await this.getSituation(id, companyId);
    await this.assertChantierAccess(
      situation.chantierId,
      companyId,
      userId,
      userRole,
    );
    if (!['BROUILLON', 'A_CORRIGER'].includes(situation.statut)) {
      throw new ConflictException('Cette situation ne peut plus être modifiée');
    }
    const lignes = await this.calculateLines(
      situation.chantierId,
      companyId,
      situation.periode,
      dto.lignes,
      id,
    );
    const updated = await this.prisma.$transaction(async (transaction) => {
      await transaction.situationLigne.deleteMany({
        where: { situationId: id },
      });
      return transaction.situation.update({
        where: { id },
        data: {
          commentaire: dto.commentaire?.trim() || null,
          motifCorrection: null,
          lignes: { create: lignes },
        },
        include: situationInclude,
      });
    });
    return this.toResponse(updated);
  }

  async submit(
    id: string,
    companyId: string,
    userId: string,
    userRole: string,
  ) {
    const situation = await this.getSituation(id, companyId);
    await this.assertChantierAccess(
      situation.chantierId,
      companyId,
      userId,
      userRole,
    );
    if (!['BROUILLON', 'A_CORRIGER'].includes(situation.statut)) {
      throw new ConflictException('La situation ne peut pas être soumise');
    }
    return this.updateSituationStatus(id, companyId, 'SOUMISE', {
      submittedAt: new Date(),
    });
  }

  async validate(id: string, companyId: string, validatorId: string) {
    const situation = await this.getSituation(id, companyId);
    if (situation.statut !== 'SOUMISE') {
      throw new ConflictException(
        'Seule une situation soumise peut être validée',
      );
    }
    return this.updateSituationStatus(id, companyId, 'VALIDEE', {
      validatedById: validatorId,
      validatedAt: new Date(),
    });
  }

  async requestCorrection(id: string, companyId: string, motif?: string) {
    if (!motif?.trim())
      throw new BadRequestException('Le motif est obligatoire');
    const situation = await this.getSituation(id, companyId);
    if (situation.statut !== 'SOUMISE') {
      throw new ConflictException(
        'Seule une situation soumise peut être corrigée',
      );
    }
    return this.updateSituationStatus(id, companyId, 'A_CORRIGER', {
      motifCorrection: motif.trim(),
    });
  }

  async createFacture(id: string, companyId: string, dto: CreateFactureDto) {
    const situation = await this.getSituation(id, companyId);
    if (situation.statut !== 'VALIDEE') {
      throw new ConflictException(
        'La situation doit être validée avant facturation',
      );
    }
    if (situation.facture)
      throw new ConflictException('Cette situation est déjà facturée');
    if (dto.retenueGarantie > this.totalFacturable(situation.lignes)) {
      throw new BadRequestException(
        'La retenue ne peut pas dépasser le montant HT',
      );
    }

    const montantHT = this.round(this.totalFacturable(situation.lignes));
    const montantTva = 0;
    const montantTTC = montantHT;
    const facture = await this.prisma.facture.create({
      data: {
        situationId: id,
        companyId,
        numero: dto.numero?.trim() || null,
        statut: 'ETABLIE',
        dateEmission: dto.dateEmission
          ? new Date(dto.dateEmission)
          : new Date(),
        dateEcheance: dto.dateEcheance ? new Date(dto.dateEcheance) : null,
        montantHT,
        tauxTva: 0,
        montantTva,
        montantTTC,
        retenueGarantie: dto.retenueGarantie,
        montantNetAPayer: this.round(montantTTC - dto.retenueGarantie),
      },
      include: { encaissements: true },
    });
    return facture;
  }

  async updateFactureStatus(
    id: string,
    companyId: string,
    dto: UpdateFactureStatutDto,
  ) {
    const facture = await this.getFacture(id, companyId);
    if (dto.statut === 'ANNULEE' && !dto.motif?.trim()) {
      throw new BadRequestException('Le motif d annulation est obligatoire');
    }
    if (
      ['BROUILLON', 'PARTIELLEMENT_ENCAISSEE', 'ENCAISSEE'].includes(dto.statut)
    ) {
      throw new BadRequestException(
        'Ce statut est géré par le workflow d encaissement',
      );
    }
    if (facture.statut === 'ANNULEE' || facture.statut === 'ENCAISSEE') {
      throw new ConflictException('Cette facture est clôturée');
    }
    return this.prisma.facture.update({
      where: { id },
      data: {
        statut: dto.statut,
        motif: dto.motif?.trim() || null,
        dateEnvoi: dto.statut === 'ENVOYEE' ? new Date() : undefined,
      },
      include: { encaissements: true },
    });
  }

  async addEncaissement(
    id: string,
    companyId: string,
    dto: CreateEncaissementDto,
  ) {
    const facture = await this.getFacture(id, companyId);
    if (['ANNULEE', 'ENCAISSEE'].includes(facture.statut)) {
      throw new ConflictException(
        'Cette facture ne peut plus recevoir de règlement',
      );
    }
    const nouveauTotal = this.round(facture.montantEncaisse + dto.montant);
    if (nouveauTotal > facture.montantNetAPayer) {
      throw new BadRequestException('Le règlement dépasse le solde restant dû');
    }
    const statut: FactureStatut =
      nouveauTotal === facture.montantNetAPayer
        ? 'ENCAISSEE'
        : 'PARTIELLEMENT_ENCAISSEE';
    return this.prisma.$transaction(async (transaction) => {
      await transaction.encaissement.create({
        data: {
          factureId: id,
          companyId,
          montant: dto.montant,
          date: new Date(dto.date),
          reference: dto.reference?.trim() || null,
          commentaire: dto.commentaire?.trim() || null,
        },
      });
      return transaction.facture.update({
        where: { id },
        data: {
          montantEncaisse: nouveauTotal,
          dateDernierEncaissement: new Date(dto.date),
          statut,
        },
        include: { encaissements: true },
      });
    });
  }

  private async calculateLines(
    chantierId: string,
    companyId: string,
    periode: Date,
    inputs: SituationLigneDto[],
    currentSituationId?: string,
  ) {
    const tasks = await this.prisma.tacheChantier.findMany({
      where: { chantierId, companyId },
      orderBy: { createdAt: 'asc' },
    });
    const inputIds = new Set(inputs.map((input) => input.tacheId));
    if (inputIds.size !== inputs.length || inputIds.size !== tasks.length) {
      throw new BadRequestException(
        'Toutes les tâches doivent être renseignées une seule fois',
      );
    }
    const taskById = new Map(tasks.map((task) => [task.id, task]));
    if (tasks.some((task) => !inputIds.has(task.id))) {
      throw new BadRequestException(
        'Une tâche du chantier est absente de la situation',
      );
    }

    const previous = await this.prisma.situation.findMany({
      where: {
        chantierId,
        companyId,
        statut: 'VALIDEE',
        periode: { lt: periode },
        ...(currentSituationId ? { id: { not: currentSituationId } } : {}),
      },
      include: { lignes: true, facture: { select: { statut: true } } },
    });
    const previousByTask = new Map<
      string,
      { progress: number; billed: number }
    >();
    for (const situation of previous) {
      for (const line of situation.lignes) {
        const current = previousByTask.get(line.tacheId) ?? {
          progress: 0,
          billed: 0,
        };
        previousByTask.set(line.tacheId, {
          progress: Math.max(current.progress, line.avancementCumule),
          billed:
            current.billed +
            (situation.facture?.statut !== 'ANNULEE'
              ? line.montantFacturableHT
              : 0),
        });
      }
    }

    return inputs.map((input) => {
      const task = taskById.get(input.tacheId);
      if (!task)
        throw new BadRequestException('Tâche introuvable dans ce chantier');
      const previousTask = previousByTask.get(task.id) ?? {
        progress: 0,
        billed: 0,
      };
      if (input.avancementCumule < previousTask.progress) {
        throw new BadRequestException(
          `L avancement de ${task.libelle} ne peut pas diminuer`,
        );
      }
      const montantVenduHT = task.prixVenduHT ?? 0;
      const montantCumuleRealiseHT = this.round(
        (montantVenduHT * input.avancementCumule) / 100,
      );
      return {
        tacheId: task.id,
        companyId,
        avancementMois: this.round(
          input.avancementCumule - previousTask.progress,
        ),
        avancementCumule: input.avancementCumule,
        montantVenduHT,
        montantCumuleRealiseHT,
        montantDejaFactureHT: this.round(previousTask.billed),
        montantFacturableHT: this.round(
          Math.max(0, montantCumuleRealiseHT - previousTask.billed),
        ),
        commentaire: input.commentaire?.trim() || null,
      };
    });
  }

  private async assertChantierAccess(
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
      },
      select: { id: true },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
  }

  private async getSituation(
    id: string,
    companyId: string,
  ): Promise<SituationWithDetails> {
    const situation = await this.prisma.situation.findFirst({
      where: { id, companyId },
      include: situationInclude,
    });
    if (!situation) throw new NotFoundException('Situation introuvable');
    return situation;
  }

  private async getFacture(id: string, companyId: string) {
    const facture = await this.prisma.facture.findFirst({
      where: { id, companyId },
      include: { encaissements: true },
    });
    if (!facture) throw new NotFoundException('Facture introuvable');
    return facture;
  }

  private async updateSituationStatus(
    id: string,
    companyId: string,
    statut: SituationStatut,
    data: Prisma.SituationUncheckedUpdateInput,
  ) {
    const updated = await this.prisma.situation.update({
      where: { id },
      data: { ...data, statut },
      include: situationInclude,
    });
    return this.toResponse(updated);
  }

  private parsePeriod(period: string) {
    const [year, month] = period.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, 1));
  }

  private totalFacturable(lines: SituationWithDetails['lignes']) {
    return lines.reduce((total, line) => total + line.montantFacturableHT, 0);
  }

  private toResponse(situation: SituationWithDetails) {
    const montantHT = this.round(this.totalFacturable(situation.lignes));
    return {
      ...situation,
      totalVenduHT: this.round(
        situation.lignes.reduce(
          (total, line) => total + line.montantVenduHT,
          0,
        ),
      ),
      montantCumuleRealiseHT: this.round(
        situation.lignes.reduce(
          (total, line) => total + line.montantCumuleRealiseHT,
          0,
        ),
      ),
      montantFacturableHT: montantHT,
      avancementGlobal: this.round(
        (situation.lignes.reduce(
          (total, line) => total + line.montantCumuleRealiseHT,
          0,
        ) /
          Math.max(
            1,
            situation.lignes.reduce(
              (total, line) => total + line.montantVenduHT,
              0,
            ),
          )) *
          100,
      ),
    };
  }

  private round(value: number) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
