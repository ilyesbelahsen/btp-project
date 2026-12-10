import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export const FOURNISSEUR_TYPES = ['MATERIAUX', 'SOUS_TRAITANCE'] as const;
export type FournisseurType = (typeof FOURNISSEUR_TYPES)[number];

export class CreateFournisseurDto {
  @ApiProperty({ example: 'Matériaux Dupont', maxLength: 160 })
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  @Matches(/\S/, { message: 'Le nom du fournisseur est obligatoire' })
  name!: string;

  @ApiProperty({ enum: FOURNISSEUR_TYPES })
  @IsIn(FOURNISSEUR_TYPES)
  type!: FournisseurType;
}
