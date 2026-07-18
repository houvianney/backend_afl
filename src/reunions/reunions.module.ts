import { Module } from '@nestjs/common';
import { ReunionsService } from './reunions.service';
import { ReunionsController } from './reunions.controller';

@Module({
  providers: [ReunionsService],
  controllers: [ReunionsController],
})
export class ReunionsModule {}
