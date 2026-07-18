import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateCotisationDto {
  @IsString()
  libelle: string;

  @IsNumber()
  @Min(0)
  montant: number;

  @IsOptional()
  @IsString()
  periode?: string;

  @IsOptional()
  dateEcheance?: string;
}
