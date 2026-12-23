import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class UpdateCompanyProfileDto {
  @IsString()
  @Matches(/\S/, { message: 'Le nom de l’entreprise est requis' })
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  legalName?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  legalForm?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  siret?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  vatNumber?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  address?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  addressComplement?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  postalCode?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @IsOptional()
  @ValidateIf((_object, value: unknown) => value !== null && value !== '')
  @IsEmail()
  @MaxLength(160)
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string | null;
}
