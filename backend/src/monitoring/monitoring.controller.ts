import { Controller, Post, Put, Get, Body, Param, UseGuards } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('monitoring')
@UseGuards(JwtAuthGuard)
export class MonitoringController {
  constructor(private monitoringService: MonitoringService) {}

  @Post('session')
  startSession(@Body() dto: { driverId: string }) {
    return this.monitoringService.startSession(dto.driverId);
  }

  @Put('session/:id/end')
  endSession(@Param('id') id: string) {
    return this.monitoringService.endSession(id);
  }

  @Put('session/:id/risk-score')
  updateRiskScore(@Param('id') id: string, @Body() dto: { score: number }) {
    return this.monitoringService.updateRiskScore(id, dto.score);
  }

  @Post('session/:id/risk-event')
  recordRiskEvent(
    @Param('id') id: string,
    @Body() dto: { eventType: string; score: number; details?: string },
  ) {
    return this.monitoringService.recordRiskEvent(id, dto.eventType, dto.score, dto.details);
  }

  @Get('session/:id')
  getSession(@Param('id') id: string) {
    return this.monitoringService.getSession(id);
  }

  @Get('driver/:driverId/sessions')
  getDriverSessions(@Param('driverId') driverId: string) {
    return this.monitoringService.getDriverSessions(driverId);
  }

  @Post('emotion')
  recordEmotion(@Body() dto: { driverId: string; emotion: string; confidence: number }) {
    return this.monitoringService.recordEmotion(dto.driverId, dto.emotion, dto.confidence);
  }

  @Get('risk-level/:score')
  getRiskLevel(@Param('score') score: string) {
    return { level: this.monitoringService.getRiskLevel(parseInt(score)) };
  }

  @Post('calculate-risk')
  calculateRiskScore(@Body() factors: {
    drowsiness: number;
    yawning: number;
    headNodding: number;
    phoneUsage: number;
    distraction: number;
    emotionState: number;
  }) {
    return { score: this.monitoringService.calculateRiskScore(factors) };
  }
}
