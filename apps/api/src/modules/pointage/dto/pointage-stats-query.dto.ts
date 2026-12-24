import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';

export class PointageStatsQueryDto {
  @ApiPropertyOptional({
    description: 'Mois demandé au format YYYY-MM',
    example: '2026-07',
  })
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Le format doit être un mois valide au format YYYY-MM',
  })
  mois?: string;
}
