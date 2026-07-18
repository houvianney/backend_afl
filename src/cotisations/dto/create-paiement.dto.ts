import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ModePaiement } from '@prisma/client';

export class CreatePaiementDto {
  @IsString()
  cotisationId: string;

  @IsString()
  membreId: string;

  @IsNumber()
  @Min(0)
  montant: number;

  @IsOptional()
  @IsEnum(ModePaiement)
  modePaiement?: ModePaiement;
}
