import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateFactureRetourGarantieDto {
  @ApiPropertyOptional({ maxLength: 80 })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  numero?: string;

  @ApiPropertyOptional({ example: '2026-11-01' })
  @IsOptional()
  @IsDateString()
  dateEmission?: string;

  @ApiPropertyOptional({
    example: '2026-11-01',
    description:
      'Si renseignée, le montant total de la facture est enregistré comme encaissé à cette date.',
  })
  @IsOptional()
  @IsDateString()
  dateEncaissement?: string;
}
