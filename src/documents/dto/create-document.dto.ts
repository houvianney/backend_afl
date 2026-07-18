import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { TypeDocument } from '@prisma/client';

export class CreateDocumentDto {
  @IsString()
  titre: string;

  @IsEnum(TypeDocument)
  type: TypeDocument;

  @IsString()
  fichierUrl: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  visiblePourTous?: boolean;
}
