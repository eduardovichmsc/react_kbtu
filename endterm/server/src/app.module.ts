import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { EquipmentModule } from './equipment/equipment.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { KitsModule } from './kits/kits.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { RentalsModule } from './rentals/rentals.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    EquipmentModule,
    KitsModule,
    RentalsModule,
    FavoritesModule,
    DashboardModule,
  ],
})
export class AppModule {}
