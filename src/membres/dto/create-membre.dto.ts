import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { TypeMembre } from '@prisma/client';

export class CreateMembreDto {
  @IsString()
  nom: string;

  @IsString()
  prenom: string;

  @IsOptional()
  @IsString()
  telephone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  adresse?: string;

  @IsOptional()
  @IsString()
  photoUrl?: string;

  @IsOptional()
  @IsEnum(TypeMembre)
  typeMembre?: TypeMembre;

  @IsOptional()
  @IsString()
  maitreApprentissage?: string;

  @IsOptional()
  @IsString()
  progression?: string;

  @IsString()
  arrondissementId: string;
}
