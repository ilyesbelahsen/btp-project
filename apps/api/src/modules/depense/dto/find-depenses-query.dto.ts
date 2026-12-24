import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MinLength } from 'class-validator';

export class FindDepensesQueryDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @Matches(/\S/, { message: 'Le chantier est requis' })
  chantierId: string;
}
