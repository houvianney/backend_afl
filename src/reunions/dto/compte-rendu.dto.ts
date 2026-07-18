import { IsString } from 'class-validator';

export class CompteRenduDto {
  @IsString()
  contenu: string;
}
