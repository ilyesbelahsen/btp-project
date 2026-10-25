import { Type } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { SituationLigneDto } from './create-situation.dto';

export class UpdateSituationDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SituationLigneDto)
  lignes: SituationLigneDto[];

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  commentaire?: string;
}
