import { IsIn, IsOptional, IsUUID } from 'class-validator';
import type { DocumentImportContext } from '@prisma/client';

export class CreateDocumentImportDto {
  @IsIn(['CREATION_CHANTIER', 'TACHES', 'DEPENSE'])
  context: DocumentImportContext;

  @IsOptional()
  @IsUUID()
  chantierId?: string;
}
