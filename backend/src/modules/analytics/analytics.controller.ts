import { Body, Controller, Delete, Get, Headers, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { RequirePermissions } from '../auth/permissions.decorator';
import { AnalyticsService } from './analytics.service';

/** 10.67: admin Analytics page (same access as Finance). */
@Controller('analytics/admin')
@RequirePermissions('subscriptions.manage', 'reports.view')
export class AnalyticsController {
  constructor(
    private readonly analytics: AnalyticsService,
    private readonly authService: AuthService,
  ) {}

  @Get('numbers')
  async numbers(@Headers('authorization') authorization?: string, @Query('range') range?: string) {
    await this.authService.requireAdmin(authorization);
    return this.analytics.numbers(range);
  }

  @Post('advice')
  async advice(@Headers('authorization') authorization: string | undefined, @Body() body: any) {
    await this.authService.requireAdmin(authorization);
    return this.analytics.advice(body);
  }

  @Get('tasks')
  async tasks(@Headers('authorization') authorization?: string) {
    await this.authService.requireAdmin(authorization);
    return this.analytics.listTasks();
  }

  @Post('tasks')
  async addTasks(@Headers('authorization') authorization: string | undefined, @Body() body: any) {
    await this.authService.requireAdmin(authorization);
    return this.analytics.addTasks(body);
  }

  @Patch('tasks/:id')
  async updateTask(@Headers('authorization') authorization: string | undefined, @Param('id', ParseIntPipe) id: number, @Body() body: any) {
    await this.authService.requireAdmin(authorization);
    return this.analytics.updateTask(id, body);
  }

  @Delete('tasks/:id')
  async deleteTask(@Headers('authorization') authorization: string | undefined, @Param('id', ParseIntPipe) id: number) {
    await this.authService.requireAdmin(authorization);
    return this.analytics.deleteTask(id);
  }
}
