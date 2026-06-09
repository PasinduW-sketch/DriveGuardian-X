import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { DriversModule } from './drivers/drivers.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { AlertsModule } from './alerts/alerts.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { GpsModule } from './gps/gps.module';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    AuthModule,
    DriversModule,
    MonitoringModule,
    AlertsModule,
    AnalyticsModule,
    GpsModule,
    EventsModule,
  ],
})
export class AppModule {}
