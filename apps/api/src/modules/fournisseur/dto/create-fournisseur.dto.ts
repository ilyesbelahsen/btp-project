import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export const FOURNISSEUR_TYPES = ['MATERIAUX', 'SOUS_TRAITANCE'] as const;
export type FournisseurType = (typeof FOURNISSEUR_TYPES)[number];

export class CreateFournisseurDto {
  @ApiProperty({ enum: FOURNISSEUR_TYPES })
  @IsIn(FOURNISSEUR_TYPES)
  type!: FournisseurType;

  @ApiProperty({ required: false, example: 'Matériaux Dupont', maxLength: 160 })
  @ValidateIf((dto: CreateFournisseurDto) => dto.type === 'MATERIAUX')
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  @Matches(/\S/, { message: 'Le nom de la société est obligatoire' })
  companyName?: string;

  @ApiProperty({ required: false, maxLength: 80 })
  @ValidateIf((dto: CreateFournisseurDto) => dto.type === 'MATERIAUX')
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @Matches(/\S/, { message: 'Le prénom du commercial est obligatoire' })
  commercialFirstName?: string;

  @ApiProperty({ required: false, maxLength: 80 })
  @ValidateIf((dto: CreateFournisseurDto) => dto.type === 'MATERIAUX')
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @Matches(/\S/, { message: 'Le nom du commercial est obligatoire' })
  commercialLastName?: string;

  @ApiProperty({ required: false, maxLength: 30 })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(30)
  @Matches(/^[+0-9\s().-]*$/)
  commercialPhone?: string;

  @ApiProperty({ required: false, maxLength: 254 })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsEmail()
  @MaxLength(254)
  commercialEmail?: string;

  @ApiProperty({ required: false, maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  domaine?: string;

  @ApiProperty({ required: false, maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fonction?: string;

  @ApiProperty({ required: false, maxLength: 80 })
  @ValidateIf((dto: CreateFournisseurDto) => dto.type === 'SOUS_TRAITANCE')
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @Matches(/\S/, { message: 'Le prénom du sous-traitant est obligatoire' })
  firstName?: string;

  @ApiProperty({ required: false, maxLength: 80 })
  @ValidateIf((dto: CreateFournisseurDto) => dto.type === 'SOUS_TRAITANCE')
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @Matches(/\S/, { message: 'Le nom du sous-traitant est obligatoire' })
  lastName?: string;

  @ApiProperty({ required: false, maxLength: 30 })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsString()
  @MaxLength(30)
  @Matches(/^[+0-9\s().-]*$/)
  phone?: string;

  @ApiProperty({ required: false, maxLength: 254 })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  )
  @IsEmail()
  @MaxLength(254)
  email?: string;
}
