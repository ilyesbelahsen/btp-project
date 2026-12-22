import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

export const FOURNISSEUR_DOCUMENT_TYPES = [
  'URSSAF',
  'ASSURANCE_CIVILE',
  'AUTRE',
] as const;
export type FournisseurDocumentType =
  (typeof FOURNISSEUR_DOCUMENT_TYPES)[number];

export class FournisseurDocumentDto {
  @ApiProperty({ enum: FOURNISSEUR_DOCUMENT_TYPES })
  @IsIn(FOURNISSEUR_DOCUMENT_TYPES)
  type!: FournisseurDocumentType;

  @ApiPropertyOptional({ maxLength: 100 })
  @ValidateIf((dto: FournisseurDocumentDto) => dto.type === 'AUTRE')
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  @Matches(/\S/, { message: 'Le type de document est obligatoire' })
  customType?: string;
}
