import { Type } from 'class-transformer';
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
