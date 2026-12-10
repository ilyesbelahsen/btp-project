import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsIn, ValidateIf } from 'class-validator';

export const DEPENSE_STATUTS_PAIEMENT = ['PAYEE', 'NON_PAYEE'] as const;
export type DepenseStatutPaiement = (typeof DEPENSE_STATUTS_PAIEMENT)[number];

export class UpdateDepensePaiementDto {
  @ApiProperty({ enum: DEPENSE_STATUTS_PAIEMENT })
  @IsIn(DEPENSE_STATUTS_PAIEMENT)
  statut!: DepenseStatutPaiement;

  @ApiPropertyOptional({
    description: 'Requise lorsque le statut est PAYEE',
    example: '2026-12-10',
  })
  @ValidateIf((dto: UpdateDepensePaiementDto) => dto.statut === 'PAYEE')
  @IsDateString()
  datePaiement?: string;
}
