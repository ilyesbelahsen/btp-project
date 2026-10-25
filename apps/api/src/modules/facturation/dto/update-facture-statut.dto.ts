import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { FactureStatut } from '@prisma/client';

export class UpdateFactureStatutDto {
  @IsEnum(FactureStatut)
  statut: FactureStatut;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  motif?: string;
}
