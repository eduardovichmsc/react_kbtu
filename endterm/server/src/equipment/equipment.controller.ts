import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { AvailabilityQueryDto, EquipmentQueryDto } from './equipment.dto.js';
import { EquipmentService } from './equipment.service.js';

@Controller('equipment')
export class EquipmentController {
  constructor(private readonly equipment: EquipmentService) {}

  @Get()
  list(@Query() query: EquipmentQueryDto) {
    return this.equipment.list(query);
  }

  @Get('filters')
  filters() {
    return this.equipment.filters();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipment.findOne(id);
  }

  @Get(':id/availability')
  availability(@Param('id', ParseIntPipe) id: number, @Query() query: AvailabilityQueryDto) {
    return this.equipment.availability(id, query);
  }
}
