import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('fatigue-trend')
  getDailyFatigueTrend(@Query('days') days?: string) {
    return this.analyticsService.getDailyFatigueTrend(days ? parseInt(days) : 7);
  }

  @Get('risk-trend')
  getWeeklyRiskTrend(@Query('weeks') weeks?: string) {
    return this.analyticsService.getWeeklyRiskTrend(weeks ? parseInt(weeks) : 4);
  }

  @Get('phone-usage')
  getPhoneUsageStats(@Query('days') days?: string) {
    return this.analyticsService.getPhoneUsageStats(days ? parseInt(days) : 7);
  }

  @Get('distraction')
  getDistractionStats(@Query('days') days?: string) {
    return this.analyticsService.getDistractionStats(days ? parseInt(days) : 7);
  }

  @Get('emotions')
  getEmotionAnalysis(@Query('days') days?: string) {
    return this.analyticsService.getEmotionAnalysis(days ? parseInt(days) : 7);
  }

  @Get('performance/:driverId')
  getDrivingPerformanceScore(@Param('driverId') driverId: string) {
    return this.analyticsService.getDrivingPerformanceScore(driverId);
  }
}
