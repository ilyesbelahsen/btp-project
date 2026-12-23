import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class FindNotesFraisQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  chantierId?: string;
}
