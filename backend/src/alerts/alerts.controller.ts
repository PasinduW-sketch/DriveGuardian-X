import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('alerts')
@UseGuards(JwtAuthGuard)
export class AlertsController {
  constructor(private alertsService: AlertsService) {}

  @Post()
  create(@Body() dto: {
    driverId: string;
    userId: string;
    alertType: string;
    severity?: string;
    message?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
  }) {
    return this.alertsService.createAlert(dto);
  }

  @Get()
  getAlerts(@Query('driverId') driverId?: string) {
    return this.alertsService.getAlerts(driverId);
  }

  @Put(':id/read')
  markAsRead(@Param('id') id: string) {
    return this.alertsService.markAsRead(id);
  }

  @Get('stats')
  getAlertStats() {
    return this.alertsService.getAlertStats();
  }
}
