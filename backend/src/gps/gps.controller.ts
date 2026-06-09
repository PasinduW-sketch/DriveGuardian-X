import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { GpsService } from './gps.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('gps')
@UseGuards(JwtAuthGuard)
export class GpsController {
  constructor(private gpsService: GpsService) {}

  @Post('location')
  updateLocation(@Body() dto: {
    driverId: string;
    latitude: number;
    longitude: number;
    speed?: number;
    heading?: number;
  }) {
    return this.gpsService.updateLocation(dto);
  }

  @Get('location/:driverId')
  getCurrentLocation(@Param('driverId') driverId: string) {
    return this.gpsService.getCurrentLocation(driverId);
  }

  @Get('history/:driverId')
  getLocationHistory(
    @Param('driverId') driverId: string,
    @Query('hours') hours?: string,
  ) {
    return this.gpsService.getLocationHistory(driverId, hours ? parseInt(hours) : 24);
  }

  @Get('all')
  getAllCurrentLocations() {
    return this.gpsService.getAllCurrentLocations();
  }
}
