import { Type } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class SituationLigneDto {
  @IsString()
  tacheId: string;

  @Type(() => Number)
  @Min(0)
  @Max(100)
  avancementCumule: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  commentaire?: string;
}

export class CreateSituationDto {
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'La période doit être au format AAAA-MM',
  })
  periode: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SituationLigneDto)
  lignes: SituationLigneDto[];

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  commentaire?: string;
}
