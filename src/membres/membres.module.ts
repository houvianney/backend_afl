import { Module } from '@nestjs/common';
import { MembresService } from './membres.service';
import { MembresController } from './membres.controller';

@Module({
  providers: [MembresService],
  controllers: [MembresController],
  exports: [MembresService],
})
export class MembresModule {}
