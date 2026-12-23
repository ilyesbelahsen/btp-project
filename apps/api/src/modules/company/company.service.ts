import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { UpdateCompanyProfileDto } from './dto/update-company-profile.dto';

const companyProfileSelect = {
  name: true,
  legalName: true,
  legalForm: true,
  siret: true,
  vatNumber: true,
  address: true,
  addressComplement: true,
  postalCode: true,
  city: true,
  phone: true,
  email: true,
  website: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CompanySelect;

@Injectable()
export class CompanyService {
  constructor(private readonly prisma: PrismaService) {}

  async findProfile(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: companyProfileSelect,
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    return company;
  }

  async updateProfile(companyId: string, dto: UpdateCompanyProfileDto) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      select: { id: true },
    });
    if (!company) throw new NotFoundException('Entreprise introuvable');

    return this.prisma.company.update({
      where: { id: companyId },
      data: {
        name: dto.name.trim(),
        legalName: this.nullableTrimmed(dto.legalName),
        legalForm: this.nullableTrimmed(dto.legalForm),
        siret: this.nullableTrimmed(dto.siret),
        vatNumber: this.nullableTrimmed(dto.vatNumber),
        address: this.nullableTrimmed(dto.address),
        addressComplement: this.nullableTrimmed(dto.addressComplement),
        postalCode: this.nullableTrimmed(dto.postalCode),
        city: this.nullableTrimmed(dto.city),
        phone: this.nullableTrimmed(dto.phone),
        email: this.nullableTrimmed(dto.email),
        website: this.nullableTrimmed(dto.website),
      },
      select: companyProfileSelect,
    });
  }

  private nullableTrimmed(value: string | null | undefined) {
    if (value === undefined) return undefined;
    return value?.trim() || null;
  }
}
