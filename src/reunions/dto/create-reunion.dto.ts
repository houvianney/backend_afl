import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateReunionDto {
  @IsString()
  titre: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  lieu?: string;

  @IsDateString()
  dateReunion: string;
}
