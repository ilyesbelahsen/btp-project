import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { FactureStatut } from '@prisma/client';

export class UpdateFactureStatutDto {
  @IsEnum(FactureStatut)
  statut: FactureStatut;

  @ApiPropertyOptional({
    description: 'Date d’envoi au client, requise pour le statut ENVOYEE',
  })
  @ValidateIf((dto: UpdateFactureStatutDto) => dto.statut === 'ENVOYEE')
  @IsDateString()
  dateEnvoi?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  motif?: string;
}
