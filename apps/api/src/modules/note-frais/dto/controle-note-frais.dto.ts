import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ControleNoteFraisDto {
  @ApiProperty({ enum: ['ACCEPTEE', 'REJETEE'] })
  @IsIn(['ACCEPTEE', 'REJETEE'])
  statut: 'ACCEPTEE' | 'REJETEE';

  @ApiPropertyOptional({
    description: 'Motif obligatoire lorsque la note est rejetée',
  })
  @ValidateIf((dto: ControleNoteFraisDto) => dto.statut === 'REJETEE')
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  @IsOptional()
  motifRejet?: string;
}
