import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { TypeTransactionCaisse } from '@prisma/client';

export class CreateTransactionDto {
  @IsEnum(TypeTransactionCaisse)
  type: TypeTransactionCaisse;

  @IsNumber()
  @Min(0)
  montant: number;

  @IsString()
  categorie: string;

  @IsOptional()
  @IsString()
  description?: string;
}
