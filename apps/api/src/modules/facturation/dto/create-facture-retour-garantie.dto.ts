import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateFactureRetourGarantieDto {
  @ApiPropertyOptional({
    maxLength: 80,
    description: 'Généré automatiquement si absent.',
    example: 'FAC-2026-00001',
  })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  numero?: string;

  @ApiProperty({
    example: '2026-11-01',
    description: 'Date d’envoi au client',
  })
  @IsDateString()
  dateEnvoi!: string;
}
