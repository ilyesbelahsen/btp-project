import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOuvrierDto } from './dto/create-ouvrier.dto';
import { UpdateOuvrierDto } from './dto/update-ouvrier.dto';
import { SubscriptionPlanService } from '../subscription-plan/subscription-plan.service';

const TEMP_PASSWORD = 'BTP@2026';
const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly plans: SubscriptionPlanService,
  ) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async createOuvrier(companyId: string, dto: CreateOuvrierDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing)
      throw new ConflictException('Cette adresse email est déjà utilisée');

    const passwordHash = await bcrypt.hash(TEMP_PASSWORD, SALT_ROUNDS);

    const ouvrier = await this.prisma.$transaction(async (transaction) => {
      await this.plans.assertMembersFit(companyId, ['OUVRIER'], transaction);
      return transaction.user.create({
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email,
          password: passwordHash,
          role: 'OUVRIER',
          companyId,
          tauxHoraire: dto.tauxHoraire,
          phone: dto.phone,
          address: dto.address,
          numeroCv: dto.numeroCv,
          mutuelle: dto.mutuelle,
          contactUrgence: dto.contactUrgence,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          tauxHoraire: true,
        },
      });
    });

    // Le mot de passe temporaire est retourné pour que le patron le communique à l'ouvrier
    return { ...ouvrier, tempPassword: TEMP_PASSWORD };
  }

  findAllOuvriers(companyId: string) {
    return this.prisma.user.findMany({
      where: { companyId, role: 'OUVRIER' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        tauxHoraire: true,
      },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
  }

  async findAllCompanyAccounts(companyId: string) {
    const accounts = await this.prisma.user.findMany({
      where: {
        companyId,
        role: { in: ['PATRON', 'COMPTABLE', 'CONDUCTEUR'] },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        invitation: {
          select: { acceptedAt: true, expiresAt: true },
        },
      },
      orderBy: [{ role: 'asc' }, { lastName: 'asc' }, { firstName: 'asc' }],
    });
    const now = new Date();

    return accounts.map(({ invitation, isActive, ...account }) => ({
      ...account,
      status: isActive
        ? 'ACTIVE'
        : invitation && !invitation.acceptedAt && invitation.expiresAt > now
          ? 'INVITATION_PENDING'
          : 'INACTIVE',
    }));
  }

  async findOuvrierDetail(id: string, companyId: string) {
    const ouvrier = await this.prisma.user.findFirst({
      where: { id, companyId, role: 'OUVRIER' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        address: true,
        numeroCv: true,
        mutuelle: true,
        contactUrgence: true,
        tauxHoraire: true,
        role: true,
        createdAt: true,
        // CA4 : chantiers affectés via M:M
        chantiers: {
          select: {
            id: true,
            name: true,
            status: true,
            startDate: true,
            endDate: true,
          },
          orderBy: { startDate: 'desc' },
        },
        // CA3 : historique des pointages
        pointages: {
          where: { companyId },
          select: {
            id: true,
            startTime: true,
            endTime: true,
            totalMinutes: true,
            totalHours: true,
            status: true,
            taches: true,
            comment: true,
            chantier: { select: { id: true, name: true } },
          },
          orderBy: { startTime: 'desc' },
        },
      },
    });

    if (!ouvrier) throw new NotFoundException('Ouvrier introuvable');
    return ouvrier;
  }

  async updateOuvrier(id: string, companyId: string, dto: UpdateOuvrierDto) {
    const ouvrier = await this.prisma.user.findFirst({
      where: { id, companyId, role: 'OUVRIER' },
      select: { id: true },
    });
    if (!ouvrier) throw new NotFoundException('Ouvrier introuvable');

    const email = dto.email.trim();
    const emailOwner = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (emailOwner && emailOwner.id !== id) {
      throw new ConflictException('Cette adresse email est déjà utilisée');
    }

    return this.prisma.user.update({
      where: { id, companyId, role: 'OUVRIER' },
      data: {
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        email,
        tauxHoraire: dto.tauxHoraire,
        phone: dto.phone?.trim() || null,
        address: dto.address?.trim() || null,
        numeroCv: dto.numeroCv?.trim() || null,
        mutuelle: dto.mutuelle?.trim() || null,
        contactUrgence: dto.contactUrgence?.trim() || null,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        tauxHoraire: true,
      },
    });
  }

  async deleteOuvrier(id: string, companyId: string) {
    const ouvrier = await this.prisma.user.findFirst({
      where: { id, companyId, role: 'OUVRIER' },
      select: { id: true },
    });
    if (!ouvrier) throw new NotFoundException('Ouvrier introuvable');

    try {
      await this.prisma.user.delete({
        where: { id, companyId, role: 'OUVRIER' },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BadRequestException(
          'Cet ouvrier possède un historique (pointages, paie ou dépenses) et ne peut pas être supprimé',
        );
      }
      throw error;
    }
    return { id };
  }
}
