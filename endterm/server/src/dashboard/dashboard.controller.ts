import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, UserId } from '../auth/jwt-auth.guard.js';
import { DashboardService } from './dashboard.service.js';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  get(@UserId() userId: number) {
    return this.dashboard.forUser(userId);
  }
}
