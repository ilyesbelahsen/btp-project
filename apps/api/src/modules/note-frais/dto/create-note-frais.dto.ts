import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { NoteFraisCategorie } from '@prisma/client';

export class CreateNoteFraisDto {
  @ApiProperty()
  @IsUUID()
  chantierId: string;

  @ApiProperty({ enum: NoteFraisCategorie })
  @IsEnum(NoteFraisCategorie)
  categorie: NoteFraisCategorie;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  montant: number;

  @ApiProperty({ example: '2026-12-23' })
  @IsDateString()
  date: string;

  @ApiProperty({ maxLength: 500 })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  @Matches(/\S/, { message: 'La description est requise' })
  description: string;
}
