import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RequestSituationCorrectionDto {
  @ApiProperty({ example: 'Le montant de la situation doit être corrigé' })
  @IsString()
  motif: string;
}
