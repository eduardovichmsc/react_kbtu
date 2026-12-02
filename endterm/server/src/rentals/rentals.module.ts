import { Module } from '@nestjs/common';
import { EquipmentModule } from '../equipment/equipment.module.js';
import { KitsModule } from '../kits/kits.module.js';
import { RentalsController } from './rentals.controller.js';
import { RentalsService } from './rentals.service.js';

@Module({
  imports: [EquipmentModule, KitsModule],
  controllers: [RentalsController],
  providers: [RentalsService],
})
export class RentalsModule {}
