import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class PlatformAdminLoginDto {
  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(12)
  @MaxLength(72)
  password: string;
}
