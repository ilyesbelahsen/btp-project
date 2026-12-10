import {
  IsString,
  IsNumber,
  IsPositive,
  IsDateString,
  IsOptional,
  IsIn,
  MinLength,
  MaxLength,
  Matches,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DepenseCategorie } from '@prisma/client';

export class CreateDepenseDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  chantierId: string;

  @ApiProperty({
    description: 'Tâche du chantier à laquelle rattacher la dépense',
  })
  @IsString()
  @MinLength(1)
  @Matches(/\S/, { message: 'La tâche est requise' })
  tacheId: string;

  @ApiProperty({ enum: ['MATERIEL', 'SOUS_TRAITANCE'] })
  @IsIn(['MATERIEL', 'SOUS_TRAITANCE'])
  categorie: DepenseCategorie;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  montant: number;

  @ApiProperty()
  @IsDateString()
  date: string;

  @ApiProperty({ description: 'Fournisseur enregistré dans l entreprise' })
  @IsUUID()
  fournisseurId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
