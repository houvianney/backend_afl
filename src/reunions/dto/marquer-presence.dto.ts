import { IsArray, IsString } from 'class-validator';

export class MarquerPresenceDto {
  @IsArray()
  @IsString({ each: true })
  membresPresentsIds: string[];
}
