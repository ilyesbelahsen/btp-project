import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FactureStatut, Prisma, SituationStatut } from '@prisma/client';
import {
  findValidatedTaskProgress,
  getAvancementMax,
} from '../../common/task-progress';
import {
  assertChantierTaskPriceCoherence,
  assertTaskPriceCoherence,
  calculateTaskPriceControl,
} from '../../common/task-price-control';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEncaissementDto } from './dto/create-encaissement.dto';
import { CreateFactureDto } from './dto/create-facture.dto';
import { CreateFactureRetourGarantieDto } from './dto/create-facture-retour-garantie.dto';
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

const facturePendingStatuses: FactureStatut[] = [
  'ENVOYEE',
  'PARTIELLEMENT_ENCAISSEE',
  'EN_RETARD',
];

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

  async getRetourGarantie(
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
      select: {
        id: true,
        budget: true,
        coefficient: true,
        marge: true,
        retenueGarantieActive: true,
        tauxRetenueGarantie: true,
        taches: {
          select: { id: true, libelle: true, prixVenduHT: true },
        },
        factureRetourGarantie: { include: { encaissements: true } },
      },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    assertTaskPriceCoherence(calculateTaskPriceControl(chantier));

    const progressByTask = await findValidatedTaskProgress(
      this.prisma,
      chantierId,
      companyId,
    );
    const avancementMax = getAvancementMax(
      chantier.retenueGarantieActive,
      chantier.tauxRetenueGarantie,
    );
    const retenueReglee =
      chantier.factureRetourGarantie?.statut === 'ENCAISSEE';
    const taches = chantier.taches.map((tache) => ({
      ...tache,
      avancementCumule: retenueReglee
        ? 100
        : (progressByTask.get(tache.id) ?? 0),
    }));
    const eligible =
      chantier.retenueGarantieActive &&
      !chantier.factureRetourGarantie &&
      taches.length > 0 &&
      taches.every((tache) => tache.avancementCumule >= avancementMax);
    const prixVenteHT =
      (chantier.budget ?? 0) * chantier.coefficient + (chantier.marge ?? 0);

    return {
      retenueGarantieActive: chantier.retenueGarantieActive,
      tauxRetenueGarantie: chantier.tauxRetenueGarantie,
      avancementMax,
      montantHT: this.round((prixVenteHT * chantier.tauxRetenueGarantie) / 100),
      eligible,
      avancementGlobal: retenueReglee
        ? 100
        : taches.length > 0
          ? this.round(
              taches.reduce(
                (total, tache) => total + tache.avancementCumule,
                0,
              ) / taches.length,
            )
          : 0,
      taches,
      facture: chantier.factureRetourGarantie,
    };
  }

  async createFactureRetourGarantie(
    chantierId: string,
    companyId: string,
    userId: string,
    dto: CreateFactureRetourGarantieDto,
  ) {
    const status = await this.getRetourGarantie(
      chantierId,
      companyId,
      userId,
      'PATRON',
    );
    if (!status.retenueGarantieActive) {
      throw new BadRequestException(
        'Aucune retenue de garantie n est configurée pour ce chantier',
      );
    }
    if (status.facture) {
      throw new ConflictException(
        'La facture de retour de garantie existe déjà',
      );
    }
    if (!status.eligible) {
      throw new BadRequestException(
        `Toutes les tâches doivent atteindre ${status.avancementMax}% avant l envoi de la facture`,
      );
    }
    if (status.montantHT <= 0) {
      throw new BadRequestException(
        'Le montant de la retenue doit être supérieur à zéro',
      );
    }

    const dateEmission = new Date();
    const dateEnvoi = new Date(dto.dateEnvoi);
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const numero =
          dto.numero?.trim() ||
          (await this.generateFactureNumero(
            transaction,
            companyId,
            dateEmission,
          ));
        const facture = await transaction.facture.create({
          data: {
            chantierId,
            companyId,
            createdById: userId,
            type: 'RETOUR_GARANTIE',
            numero,
            statut: 'ENVOYEE',
            dateEmission,
            dateEnvoi,
            montantHT: status.montantHT,
            tauxTva: 0,
            montantTva: 0,
            montantTTC: status.montantHT,
            retenueGarantie: 0,
            montantNetAPayer: status.montantHT,
            montantEncaisse: 0,
            dateDernierEncaissement: null,
          },
        });
        return transaction.facture.findUniqueOrThrow({
          where: { id: facture.id },
          include: { encaissements: true },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'La facture de retour de garantie existe déjà',
        );
      }
      throw error;
    }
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

  async findOneFacture(id: string, companyId: string) {
    return this.getFacture(id, companyId);
  }

  async create(
    chantierId: string,
    companyId: string,
    userId: string,
    userRole: string,
    dto: CreateSituationDto,
  ) {
    await this.assertChantierAccess(chantierId, companyId, userId, userRole);
    await this.assertNotFinalized(chantierId, companyId);
    const periode = this.parsePeriod(dto.periode);
    await this.assertNoSituationAfterProgressCeiling(
      chantierId,
      companyId,
      periode,
    );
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
    await this.assertNotFinalized(situation.chantierId, companyId);
    await this.assertNoSituationAfterProgressCeiling(
      situation.chantierId,
      companyId,
      situation.periode,
    );
    const facture = situation.facture;
    const hasNoEncaissements =
      facture?.montantEncaisse === 0 && facture.encaissements.length === 0;
    const isReopening = Boolean(
      situation.statut === 'VALIDEE' &&
      facture &&
      facturePendingStatuses.includes(facture.statut) &&
      hasNoEncaissements,
    );
    const isEditable = ['BROUILLON', 'A_CORRIGER'].includes(situation.statut);
    if (!isEditable && !isReopening) {
      throw new ConflictException('Cette situation ne peut plus être modifiée');
    }
    if (isReopening && !['ADMIN', 'PATRON'].includes(userRole)) {
      throw new ForbiddenException(
        'Seul le patron peut rouvrir une situation en attente d encaissement',
      );
    }

    const factureToUpdate =
      isReopening ||
      (situation.statut === 'BROUILLON' &&
        facture?.statut === 'ETABLIE' &&
        hasNoEncaissements)
        ? facture
        : null;
    const lignes = await this.calculateLines(
      situation.chantierId,
      companyId,
      situation.periode,
      dto.lignes,
      id,
    );
    const nouveauMontantHT = this.round(
      lignes.reduce((total, ligne) => total + ligne.montantFacturableHT, 0),
    );
    if (
      factureToUpdate &&
      factureToUpdate.retenueGarantie >
        nouveauMontantHT * (1 + factureToUpdate.tauxTva / 100)
    ) {
      throw new BadRequestException(
        'La retenue de garantie dépasse le nouveau montant de la facture',
      );
    }
    const updated = await this.prisma.$transaction(async (transaction) => {
      await transaction.situationLigne.deleteMany({
        where: { situationId: id },
      });
      if (factureToUpdate) {
        const montantHT = nouveauMontantHT;
        const montantTva = this.round(
          (montantHT * factureToUpdate.tauxTva) / 100,
        );
        const montantTTC = this.round(montantHT + montantTva);
        const updatedFacture = await transaction.facture.updateMany({
          where: {
            id: factureToUpdate.id,
            situationId: id,
            companyId,
            statut: isReopening ? { in: facturePendingStatuses } : 'ETABLIE',
            montantEncaisse: 0,
          },
          data: {
            statut: 'ETABLIE',
            dateEnvoi: null,
            dateDernierEncaissement: null,
            montantEncaisse: 0,
            montantHT,
            montantTva,
            montantTTC,
            montantNetAPayer: this.round(
              montantTTC - factureToUpdate.retenueGarantie,
            ),
          },
        });
        if (updatedFacture.count !== 1) {
          throw new ConflictException(
            'La facture a changé ou a reçu un encaissement ; la situation ne peut plus être rouverte',
          );
        }
      }
      return transaction.situation.update({
        where: { id, companyId },
        data: {
          ...(isReopening && {
            statut: 'BROUILLON',
            submittedAt: null,
            validatedById: null,
            validatedAt: null,
          }),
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
    await this.assertNotFinalized(situation.chantierId, companyId);
    await this.assertNoSituationAfterProgressCeiling(
      situation.chantierId,
      companyId,
      situation.periode,
    );
    await this.assertSituationWithinRetention(situation);
    if (!['BROUILLON', 'A_CORRIGER'].includes(situation.statut)) {
      throw new ConflictException('La situation ne peut pas être soumise');
    }
    return this.updateSituationStatus(id, companyId, 'SOUMISE', {
      submittedAt: new Date(),
    });
  }

  async validate(id: string, companyId: string, validatorId: string) {
    const situation = await this.getSituation(id, companyId);
    await this.assertNotFinalized(situation.chantierId, companyId);
    await this.assertNoSituationAfterProgressCeiling(
      situation.chantierId,
      companyId,
      situation.periode,
    );
    await this.assertSituationWithinRetention(situation);
    if (!['BROUILLON', 'A_CORRIGER', 'SOUMISE'].includes(situation.statut)) {
      throw new ConflictException('La situation ne peut pas être validée');
    }

    const existingInvoice = situation.facture;
    if (
      existingInvoice &&
      (existingInvoice.statut !== 'ETABLIE' ||
        existingInvoice.montantEncaisse > 0 ||
        existingInvoice.encaissements.length > 0)
    ) {
      throw new ConflictException(
        'La facture associée ne peut pas être établie à nouveau',
      );
    }

    const validatedAt = new Date();
    const validation = await this.prisma.$transaction(async (transaction) => {
      const updated = await transaction.situation.updateMany({
        where: { id, companyId, statut: situation.statut },
        data: {
          statut: 'VALIDEE',
          validatedById: validatorId,
          validatedAt,
        },
      });
      if (updated.count !== 1) {
        throw new ConflictException('La situation a changé ; rechargez-la');
      }

      if (!existingInvoice) {
        const montantHT = this.round(this.totalFacturable(situation.lignes));
        const numero = await this.generateFactureNumero(
          transaction,
          companyId,
          validatedAt,
        );
        await transaction.facture.create({
          data: {
            situationId: id,
            companyId,
            numero,
            statut: 'ETABLIE',
            dateEmission: validatedAt,
            dateEcheance: null,
            montantHT,
            tauxTva: 0,
            montantTva: 0,
            montantTTC: montantHT,
            retenueGarantie: 0,
            montantNetAPayer: montantHT,
          },
        });
      }

      const validatedSituation = await transaction.situation.findFirst({
        where: { id, companyId },
        include: situationInclude,
      });
      if (!validatedSituation) {
        throw new NotFoundException('Situation introuvable');
      }
      return validatedSituation;
    });
    return this.toResponse(validation);
  }

  async requestCorrection(id: string, companyId: string, motif?: string) {
    if (!motif?.trim())
      throw new BadRequestException('Le motif est obligatoire');
    const situation = await this.getSituation(id, companyId);
    await this.assertNotFinalized(situation.chantierId, companyId);
    await this.assertNoSituationAfterProgressCeiling(
      situation.chantierId,
      companyId,
      situation.periode,
    );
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
    const dateEmission = dto.dateEmission
      ? new Date(dto.dateEmission)
      : new Date();
    return this.prisma.$transaction(async (transaction) => {
      const numero =
        dto.numero?.trim() ||
        (await this.generateFactureNumero(
          transaction,
          companyId,
          dateEmission,
        ));
      return transaction.facture.create({
        data: {
          situationId: id,
          companyId,
          numero,
          statut: 'ETABLIE',
          dateEmission,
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
    });
  }

  async updateFactureStatus(
    id: string,
    companyId: string,
    dto: UpdateFactureStatutDto,
  ) {
    if (dto.statut === 'ENVOYEE' && !dto.dateEnvoi) {
      throw new BadRequestException('La date d envoi est obligatoire');
    }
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
    const dateEnvoi =
      dto.statut === 'ENVOYEE' && dto.dateEnvoi
        ? new Date(dto.dateEnvoi)
        : undefined;
    const updated = await this.prisma.facture.updateMany({
      where: {
        id,
        companyId,
        statut: facture.statut,
        montantEncaisse: facture.montantEncaisse,
      },
      data: {
        statut: dto.statut,
        motif: dto.motif?.trim() || null,
        dateEnvoi,
        dateEcheance:
          dateEnvoi && !facture.dateEcheance
            ? this.addOneCalendarMonth(dateEnvoi)
            : undefined,
      },
    });
    if (updated.count !== 1) {
      throw new ConflictException(
        'La facture a changé ; actualisez-la avant de modifier son statut',
      );
    }

    return this.prisma.facture.findFirstOrThrow({
      where: { id, companyId },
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
      const updated = await transaction.facture.updateMany({
        where: {
          id,
          companyId,
          statut: facture.statut,
          montantEncaisse: facture.montantEncaisse,
          montantNetAPayer: facture.montantNetAPayer,
        },
        data: {
          montantEncaisse: nouveauTotal,
          dateDernierEncaissement: new Date(dto.date),
          statut,
        },
      });
      if (updated.count !== 1) {
        throw new ConflictException(
          'La facture a changé ; actualisez son solde avant d’enregistrer le règlement',
        );
      }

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
      return transaction.facture.findFirstOrThrow({
        where: { id, companyId },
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
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
      select: { retenueGarantieActive: true, tauxRetenueGarantie: true },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    const avancementMax = getAvancementMax(
      chantier.retenueGarantieActive,
      chantier.tauxRetenueGarantie,
    );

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
      if (input.avancementCumule > avancementMax) {
        throw new BadRequestException(
          `L'avancement de ${task.libelle} ne peut pas dépasser ${avancementMax} % en raison de la retenue de garantie. Si la tâche est terminée, indiquez ${avancementMax} %. Le suivi de retenue passera à 100 % après le règlement complet de la facture de retour de garantie ; l'historique conservera le cumul validé.`,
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

  private async generateFactureNumero(
    transaction: Prisma.TransactionClient,
    companyId: string,
    dateEmission: Date,
  ) {
    const year = dateEmission.getUTCFullYear();
    let sequence = await transaction.factureNumeroSequence.upsert({
      where: { companyId_year: { companyId, year } },
      create: { companyId, year, lastNumber: 1 },
      update: { lastNumber: { increment: 1 } },
      select: { lastNumber: true },
    });

    while (true) {
      const numero = `FAC-${year}-${String(sequence.lastNumber).padStart(5, '0')}`;
      const existingFacture = await transaction.facture.findFirst({
        where: { companyId, numero },
        select: { id: true },
      });
      if (!existingFacture) return numero;

      sequence = await transaction.factureNumeroSequence.update({
        where: { companyId_year: { companyId, year } },
        data: { lastNumber: { increment: 1 } },
        select: { lastNumber: true },
      });
    }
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
      select: {
        id: true,
        budget: true,
        coefficient: true,
        marge: true,
        taches: { select: { prixVenduHT: true } },
      },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    assertTaskPriceCoherence(calculateTaskPriceControl(chantier));
  }

  private async assertNotFinalized(chantierId: string, companyId: string) {
    const factureRetour = await this.prisma.facture.findUnique({
      where: { chantierId },
      select: { id: true, companyId: true },
    });
    if (factureRetour?.companyId === companyId) {
      throw new ConflictException(
        'Le chantier est finalisé par sa facture de retour de garantie',
      );
    }
  }

  private async assertNoSituationAfterProgressCeiling(
    chantierId: string,
    companyId: string,
    periode: Date,
  ) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: chantierId, companyId },
      select: {
        retenueGarantieActive: true,
        tauxRetenueGarantie: true,
        taches: { select: { id: true } },
      },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');

    const avancementMax = getAvancementMax(
      chantier.retenueGarantieActive,
      chantier.tauxRetenueGarantie,
    );
    const situationsAvantPeriode = await this.prisma.situation.findMany({
      where: {
        chantierId,
        companyId,
        statut: 'VALIDEE',
        periode: { lt: periode },
      },
      orderBy: { periode: 'asc' },
      select: {
        periode: true,
        lignes: {
          select: { tacheId: true, avancementCumule: true },
        },
      },
    });
    const periodeAuPlafond = situationsAvantPeriode.find(
      (situation) =>
        chantier.taches.length > 0 &&
        chantier.taches.every((tache) =>
          situation.lignes.some(
            (ligne) =>
              ligne.tacheId === tache.id &&
              ligne.avancementCumule >= avancementMax,
          ),
        ),
    );
    if (!periodeAuPlafond) return;

    const periodeLabel = periodeAuPlafond.periode.toLocaleDateString('fr-FR', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
    const message =
      avancementMax < 100
        ? `Toutes les tâches ont atteint ${avancementMax} % en ${periodeLabel}. Le plafond des situations est atteint ; aucune période ultérieure ne peut être créée.`
        : `Toutes les tâches ont atteint 100 % en ${periodeLabel}. Le chantier est complet et aucune situation ultérieure n'est autorisée.`;
    throw new ConflictException(message);
  }

  private async assertSituationWithinRetention(
    situation: SituationWithDetails,
  ) {
    const chantier = await this.prisma.chantier.findFirst({
      where: { id: situation.chantierId, companyId: situation.companyId },
      select: { retenueGarantieActive: true, tauxRetenueGarantie: true },
    });
    if (!chantier) throw new NotFoundException('Chantier introuvable');
    const avancementMax = getAvancementMax(
      chantier.retenueGarantieActive,
      chantier.tauxRetenueGarantie,
    );
    if (
      situation.lignes.some((line) => line.avancementCumule > avancementMax)
    ) {
      throw new BadRequestException(
        `Toutes les tâches doivent respecter le plafond d avancement de ${avancementMax}%`,
      );
    }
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
    await assertChantierTaskPriceCoherence(
      this.prisma,
      situation.chantierId,
      companyId,
    );
    return situation;
  }

  private async getFacture(id: string, companyId: string) {
    const facture = await this.prisma.facture.findFirst({
      where: { id, companyId },
      include: {
        encaissements: true,
        situation: {
          select: {
            id: true,
            chantierId: true,
            periode: true,
            chantier: { select: { id: true, name: true } },
          },
        },
        chantier: { select: { id: true, name: true } },
      },
    });
    if (!facture) throw new NotFoundException('Facture introuvable');
    const chantierId = facture.situation?.chantierId ?? facture.chantierId;
    if (!chantierId) throw new NotFoundException('Chantier introuvable');
    await assertChantierTaskPriceCoherence(this.prisma, chantierId, companyId);
    return facture;
  }

  private async updateSituationStatus(
    id: string,
    companyId: string,
    statut: SituationStatut,
    data: Prisma.SituationUncheckedUpdateInput,
  ) {
    const updated = await this.prisma.situation.update({
      where: { id, companyId },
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

  private addOneCalendarMonth(date: Date) {
    const result = new Date(date);
    const day = result.getUTCDate();
    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + 1);
    const lastDayOfMonth = new Date(
      Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
    ).getUTCDate();
    result.setUTCDate(Math.min(day, lastDayOfMonth));
    return result;
  }
}
