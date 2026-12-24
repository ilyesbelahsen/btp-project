import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsArray,
  IsDateString,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Role } from '@prisma/client';

export const TENANT_ROLES = [
  Role.PATRON,
  Role.COMPTABLE,
  Role.CONDUCTEUR,
  Role.OUVRIER,
] as const;
export type TenantRole = (typeof TENANT_ROLES)[number];

export class CreateCompanyProfileDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  legalName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(14)
  siret?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  postalCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  email?: string;
}

export class CreateCompanyOfferDto {
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  planId: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  contractReference?: string;

  @IsDateString()
  startsAt: string;

  @IsOptional()
  @IsDateString()
  endsAt?: string;
}

export class UpdateCompanyPlanDto {
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  planId: string;
}

export class InviteCompanyMemberDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName: string;

  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsIn(TENANT_ROLES)
  role: TenantRole;
}

export class CreateCompanyProvisioningDto {
  @ValidateNested()
  @Type(() => CreateCompanyProfileDto)
  company: CreateCompanyProfileDto;

  @ValidateNested()
  @Type(() => CreateCompanyOfferDto)
  offer: CreateCompanyOfferDto;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => InviteCompanyMemberDto)
  members: InviteCompanyMemberDto[];
}

export class CreateCompanyInvitationsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => InviteCompanyMemberDto)
  members: InviteCompanyMemberDto[];
}

export class SetCompanyUserStatusDto {
  @IsBoolean()
  isActive: boolean;
}

export class AcceptInvitationDto {
  @IsString()
  @MinLength(32)
  @MaxLength(256)
  token: string;

  @IsString()
  @MinLength(12)
  @MaxLength(72)
  password: string;
}
