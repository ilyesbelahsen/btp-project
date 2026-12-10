import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import {
  FOURNISSEUR_TYPES,
  type FournisseurType,
} from './create-fournisseur.dto';

export class FournisseurTypeQueryDto {
  @ApiProperty({ enum: FOURNISSEUR_TYPES })
  @IsIn(FOURNISSEUR_TYPES)
  type!: FournisseurType;
}
