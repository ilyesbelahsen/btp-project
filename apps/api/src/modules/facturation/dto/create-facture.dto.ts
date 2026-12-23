import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFactureDto {
  @ApiPropertyOptional({
    maxLength: 80,
    description: 'Généré automatiquement si absent.',
    example: 'FAC-2026-00001',
  })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  numero?: string;

  @IsOptional()
  @IsDateString()
  dateEmission?: string;

  @IsOptional()
  @IsDateString()
  dateEcheance?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  tauxTva: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  retenueGarantie: number;
}
