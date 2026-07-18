import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ArrondissementsModule } from './arrondissements/arrondissements.module';
import { MembresModule } from './membres/membres.module';
import { CotisationsModule } from './cotisations/cotisations.module';
import { FinancesModule } from './finances/finances.module';
import { ReunionsModule } from './reunions/reunions.module';
import { DocumentsModule } from './documents/documents.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ContactModule } from './contact/contact.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ArrondissementsModule,
    MembresModule,
    CotisationsModule,
    FinancesModule,
    ReunionsModule,
    DocumentsModule,
    DashboardModule,
    ContactModule,
  ],
})
export class AppModule {}
