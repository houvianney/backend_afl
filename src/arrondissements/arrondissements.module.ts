import { Module } from '@nestjs/common';
import { ArrondissementsService } from './arrondissements.service';
import { ArrondissementsController } from './arrondissements.controller';

@Module({
  providers: [ArrondissementsService],
  controllers: [ArrondissementsController],
  exports: [ArrondissementsService],
})
export class ArrondissementsModule {}
