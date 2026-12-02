import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, UserId } from '../auth/jwt-auth.guard.js';
import { CreateRentalDto, RentalsQueryDto, ReturnRentalDto, UpdateRentalDto } from './rentals.dto.js';
import { RentalsService } from './rentals.service.js';

@Controller('rentals')
@UseGuards(JwtAuthGuard)
export class RentalsController {
  constructor(private readonly rentals: RentalsService) {}

  @Get()
  list(@UserId() userId: number, @Query() query: RentalsQueryDto) {
    return this.rentals.list(userId, query);
  }

  @Post('quote')
  @HttpCode(200)
  quote(@UserId() userId: number, @Body() dto: CreateRentalDto) {
    return this.rentals.quote(userId, dto);
  }

  @Get(':id')
  findOne(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.rentals.findOne(userId, id);
  }

  @Post()
  create(@UserId() userId: number, @Body() dto: CreateRentalDto) {
    return this.rentals.create(userId, dto);
  }

  @Patch(':id')
  update(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRentalDto) {
    return this.rentals.update(userId, id, dto);
  }

  @Post(':id/pickup')
  @HttpCode(200)
  pickup(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.rentals.pickup(userId, id);
  }

  @Post(':id/return')
  @HttpCode(200)
  returnRental(@UserId() userId: number, @Param('id', ParseIntPipe) id: number, @Body() dto: ReturnRentalDto) {
    return this.rentals.returnRental(userId, id, dto);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  cancel(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.rentals.cancel(userId, id);
  }

  @Delete(':id')
  remove(@UserId() userId: number, @Param('id', ParseIntPipe) id: number) {
    return this.rentals.remove(userId, id);
  }
}
