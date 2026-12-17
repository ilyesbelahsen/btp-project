import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export const FOURNISSEUR_DOCUMENT_TYPES = [
  'URSSAF',
  'ASSURANCE_CIVILE',
] as const;
export type FournisseurDocumentType =
  (typeof FOURNISSEUR_DOCUMENT_TYPES)[number];

export class FournisseurDocumentDto {
  @ApiProperty({ enum: FOURNISSEUR_DOCUMENT_TYPES })
  @IsIn(FOURNISSEUR_DOCUMENT_TYPES)
  type!: FournisseurDocumentType;
}
