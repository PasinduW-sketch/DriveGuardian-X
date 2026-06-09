import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class MonitoringService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async startSession(driverId: string) {
    const session = await this.prisma.monitoringSession.create({
      data: { driverId },
    });
    return session;
  }

  async endSession(sessionId: string) {
    const session = await this.prisma.monitoringSession.update({
      where: { id: sessionId },
      data: { endTime: new Date(), status: 'completed' },
    });
    return session;
  }

  async updateRiskScore(sessionId: string, score: number) {
    const session = await this.prisma.monitoringSession.update({
      where: { id: sessionId },
      data: { riskScore: score },
    });

    const riskLevel = this.getRiskLevel(score);
    if (riskLevel === 'critical' || riskLevel === 'dangerous') {
      await this.eventsGateway.emitAlert({
        sessionId,
        riskScore: score,
        riskLevel,
        message: `Driver risk score: ${score} - ${riskLevel.toUpperCase()}`,
      });
    }

    return session;
  }

  async getSession(sessionId: string) {
    const session = await this.prisma.monitoringSession.findUnique({
      where: { id: sessionId },
      include: { riskEvents: true },
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async getDriverSessions(driverId: string) {
    return this.prisma.monitoringSession.findMany({
      where: { driverId },
      orderBy: { startTime: 'desc' },
      take: 50,
    });
  }

  async recordEmotion(driverId: string, emotion: string, confidence: number) {
    return this.prisma.emotion.create({
      data: { driverId, emotion, confidence },
    });
  }

  async recordRiskEvent(sessionId: string, eventType: string, score: number, details?: string) {
    return this.prisma.riskEvent.create({
      data: { sessionId, eventType, score, details },
    });
  }

  getRiskLevel(score: number): string {
    if (score >= 90) return 'critical';
    if (score >= 70) return 'dangerous';
    if (score >= 50) return 'warning';
    if (score >= 30) return 'moderate';
    return 'safe';
  }

  calculateRiskScore(factors: {
    drowsiness: number;
    yawning: number;
    headNodding: number;
    phoneUsage: number;
    distraction: number;
    emotionState: number;
  }): number {
    const weights = {
      drowsiness: 0.25,
      yawning: 0.10,
      headNodding: 0.10,
      phoneUsage: 0.20,
      distraction: 0.20,
      emotionState: 0.15,
    };

    const score =
      factors.drowsiness * weights.drowsiness +
      factors.yawning * weights.yawning +
      factors.headNodding * weights.headNodding +
      factors.phoneUsage * weights.phoneUsage +
      factors.distraction * weights.distraction +
      factors.emotionState * weights.emotionState;

    return Math.min(Math.round(score), 100);
  }
}
