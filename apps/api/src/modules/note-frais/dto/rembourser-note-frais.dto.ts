import { ApiProperty } from '@nestjs/swagger';
import { IsDateString } from 'class-validator';

export class RembourserNoteFraisDto {
  @ApiProperty({ example: '2026-12-23' })
  @IsDateString()
  dateRemboursement: string;
}
