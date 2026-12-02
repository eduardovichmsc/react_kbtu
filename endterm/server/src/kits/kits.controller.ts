import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, UserId } from '../auth/jwt-auth.guard.js';
import { CreateKitDto, UpdateKitDto } from './kits.dto.js';
import { KitsService } from './kits.service.js';

@Controller('kits')
@UseGuards(JwtAuthGuard)
export class KitsController {
  constructor(private readonly kits: KitsService) {}

  @Get()
  list(@UserId() userId: number) {
    return this.kits.list(userId);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.kits.findOne(userId, id);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateKitDto) {
    return this.kits.create(userId, dto);
  }

  @Patch(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateKitDto) {
    return this.kits.update(userId, id, dto);
  }

  @Delete(':id')
  remove(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.kits.remove(userId, id);
  }
}
