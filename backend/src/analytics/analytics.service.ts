import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [activeSessions, totalAlerts, totalDrivers, avgRiskScore] = await Promise.all([
      this.prisma.monitoringSession.count({ where: { status: 'active' } }),
      this.prisma.alert.count(),
      this.prisma.driver.count(),
      this.prisma.monitoringSession.aggregate({ _avg: { riskScore: true } }),
    ]);

    return {
      activeSessions,
      totalAlerts,
      totalDrivers,
      avgRiskScore: Math.round(avgRiskScore._avg.riskScore || 0),
    };
  }

  async getDailyFatigueTrend(days: number = 7) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const sessions = await this.prisma.monitoringSession.findMany({
      where: {
        startTime: { gte: startDate, lte: endDate },
        riskScore: { not: null },
      },
      orderBy: { startTime: 'asc' },
    });

    const trend: Record<string, { date: string; avgRisk: number; count: number }> = {};
    sessions.forEach((s) => {
      const date = s.startTime.toISOString().split('T')[0];
      if (!trend[date]) trend[date] = { date, avgRisk: 0, count: 0 };
      trend[date].avgRisk += s.riskScore || 0;
      trend[date].count += 1;
    });

    return Object.values(trend).map((t) => ({
      date: t.date,
      avgRisk: Math.round(t.avgRisk / t.count),
      sessions: t.count,
    }));
  }

  async getWeeklyRiskTrend(weeks: number = 4) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - weeks * 7);

    const sessions = await this.prisma.monitoringSession.findMany({
      where: {
        startTime: { gte: startDate, lte: endDate },
        riskScore: { not: null },
      },
      orderBy: { startTime: 'asc' },
    });

    const trend: Record<string, { week: string; avgRisk: number; count: number }> = {};
    sessions.forEach((s) => {
      const d = new Date(s.startTime);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const week = weekStart.toISOString().split('T')[0];
      if (!trend[week]) trend[week] = { week, avgRisk: 0, count: 0 };
      trend[week].avgRisk += s.riskScore || 0;
      trend[week].count += 1;
    });

    return Object.values(trend).map((t) => ({
      week: t.week,
      avgRisk: Math.round(t.avgRisk / t.count),
      sessions: t.count,
    }));
  }

  async getPhoneUsageStats(days: number = 7) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const phoneAlerts = await this.prisma.alert.findMany({
      where: {
        alertType: 'phone_usage',
        createdAt: { gte: startDate, lte: endDate },
      },
    });

    return {
      totalIncidents: phoneAlerts.length,
      dailyAvg: Math.round(phoneAlerts.length / days),
    };
  }

  async getDistractionStats(days: number = 7) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const distractionAlerts = await this.prisma.alert.findMany({
      where: {
        alertType: 'distraction',
        createdAt: { gte: startDate, lte: endDate },
      },
    });

    return {
      totalIncidents: distractionAlerts.length,
      dailyAvg: Math.round(distractionAlerts.length / days),
    };
  }

  async getEmotionAnalysis(days: number = 7) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const emotions = await this.prisma.emotion.findMany({
      where: { timestamp: { gte: startDate, lte: endDate } },
    });

    const counts: Record<string, number> = {};
    emotions.forEach((e) => {
      counts[e.emotion] = (counts[e.emotion] || 0) + 1;
    });

    return Object.entries(counts).map(([emotion, count]) => ({
      emotion,
      count,
      percentage: Math.round((count / emotions.length) * 100),
    }));
  }

  async getDrivingPerformanceScore(driverId: string) {
    const sessions = await this.prisma.monitoringSession.findMany({
      where: { driverId, riskScore: { not: null } },
      orderBy: { startTime: 'desc' },
      take: 30,
    });

    if (sessions.length === 0) return { score: 100, sessions: 0 };

    const avgRisk = sessions.reduce((sum, s) => sum + (s.riskScore || 0), 0) / sessions.length;
    const performanceScore = Math.max(0, 100 - avgRisk);

    return {
      score: Math.round(performanceScore),
      sessions: sessions.length,
      avgRisk: Math.round(avgRisk),
    };
  }
}
