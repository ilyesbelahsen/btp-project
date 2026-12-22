import {
  IsArray,
  IsDateString,
  IsIn,
  IsNumber,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateChantierDto } from '../../chantier/dto/create-chantier.dto';
import { TacheDto } from '../../tache-chantier/dto/tache.dto';

export class ConfirmDocumentImportExpenseDto {
  @IsUUID()
  tacheId: string;

  @IsIn(['MATERIEL', 'SOUS_TRAITANCE'])
  categorie: 'MATERIEL' | 'SOUS_TRAITANCE';

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  montant: number;

  @IsDateString()
  date: string;

  @IsUUID()
  fournisseurId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}

export class ConfirmDocumentImportDto {
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateChantierDto)
  chantier?: CreateChantierDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TacheDto)
  taches?: TacheDto[];

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ConfirmDocumentImportExpenseDto)
  depense?: ConfirmDocumentImportExpenseDto;
}
