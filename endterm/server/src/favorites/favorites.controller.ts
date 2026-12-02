import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ArrayMaxSize, IsArray, IsInt } from 'class-validator';
import { JwtAuthGuard, UserId } from '../auth/jwt-auth.guard.js';
import { FavoritesService } from './favorites.service.js';

class MergeFavoritesDto {
  @IsArray()
  @ArrayMaxSize(200)
  @IsInt({ each: true })
  ids: number[];
}

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favorites: FavoritesService) {}

  @Get()
  list(@UserId() userId: number) {
    return this.favorites.list(userId);
  }

  @Post('merge')
  merge(@UserId() userId: number, @Body() dto: MergeFavoritesDto) {
    return this.favorites.merge(userId, dto.ids);
  }

  @Post(':equipmentId')
  add(@UserId() userId: number, @Param('equipmentId', ParseIntPipe) equipmentId: number) {
    return this.favorites.add(userId, equipmentId);
  }

  @Delete(':equipmentId')
  remove(@UserId() userId: number, @Param('equipmentId', ParseIntPipe) equipmentId: number) {
    return this.favorites.remove(userId, equipmentId);
  }
}
