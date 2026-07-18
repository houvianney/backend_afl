import { Module } from '@nestjs/common';
import { CotisationsService } from './cotisations.service';
import { PaiementsService } from './paiements.service';
import { CotisationsController } from './cotisations.controller';
import { PaiementsController } from './paiements.controller';

@Module({
  providers: [CotisationsService, PaiementsService],
  controllers: [CotisationsController, PaiementsController],
  exports: [CotisationsService, PaiementsService],
})
export class CotisationsModule {}
