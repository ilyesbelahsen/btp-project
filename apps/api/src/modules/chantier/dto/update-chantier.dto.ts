import {
  IsString,
  MinLength,
  IsNumber,
  IsInt,
  Min,
  Max,
  IsDateString,
  IsOptional,
  IsBoolean,
  ValidateIf,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateChantierDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  client?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  budgetMainOeuvre?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  budgetMateriaux?: number;

  @ApiPropertyOptional({ description: 'Prix de vente HT saisi par le patron' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  prixVenteHT?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  retenueGarantieActive?: boolean;

  @ApiPropertyOptional({
    description: 'Pourcentage de retenue appliqué au prix de vente HT',
    minimum: 0.01,
    maximum: 99.99,
  })
  @ValidateIf((dto: UpdateChantierDto) => dto.retenueGarantieActive !== false)
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(99.99)
  tauxRetenueGarantie?: number;

  @ApiPropertyOptional({
    example: 1.2,
    description:
      'Coefficient appliqué au budget total pour calculer la marge visée',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  coefficient?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  zoneCategorie?: number;

  @ApiPropertyOptional()
  @ValidateIf((_dto: UpdateChantierDto, value: unknown) => value !== undefined)
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf(
    (_dto: UpdateChantierDto, value: unknown) =>
      value !== undefined && value !== null,
  )
  @IsDateString()
  endDate?: string | null;
}
