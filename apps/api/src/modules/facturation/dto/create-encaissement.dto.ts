import { Type } from 'class-transformer';
import {
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateEncaissementDto {
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  montant: number;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  commentaire?: string;
}
