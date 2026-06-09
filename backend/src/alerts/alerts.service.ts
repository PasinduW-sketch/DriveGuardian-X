import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AlertsService {
  private transporter: nodemailer.Transporter;

  constructor(private prisma: PrismaService) {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async createAlert(dto: {
    driverId: string;
    userId: string;
    alertType: string;
    severity?: string;
    message?: string;
    location?: string;
    latitude?: number;
    longitude?: number;
  }) {
    const alert = await this.prisma.alert.create({
      data: {
        driverId: dto.driverId,
        userId: dto.userId,
        alertType: dto.alertType,
        severity: dto.severity || 'warning',
        message: dto.message,
        location: dto.location,
        latitude: dto.latitude,
        longitude: dto.longitude,
      },
    });

    if (dto.severity === 'critical' || dto.severity === 'dangerous') {
      await this.sendEmailAlert(alert);
      await this.sendSmsAlert(alert);
    }

    return alert;
  }

  async getAlerts(driverId?: string) {
    const where = driverId ? { driverId } : {};
    return this.prisma.alert.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { driver: { include: { user: true } } },
    });
  }

  async markAsRead(alertId: string) {
    return this.prisma.alert.update({
      where: { id: alertId },
      data: { read: true },
    });
  }

  async sendEmailAlert(alert: any) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: process.env.ALERT_EMAIL,
        subject: `DriveGuard Alert: ${alert.severity.toUpperCase()} - ${alert.alertType}`,
        html: `
          <h2>DriveGuard AI Pro - Emergency Alert</h2>
          <p><strong>Type:</strong> ${alert.alertType}</p>
          <p><strong>Severity:</strong> ${alert.severity}</p>
          <p><strong>Message:</strong> ${alert.message || 'No message'}</p>
          <p><strong>Location:</strong> ${alert.location || 'Unknown'}</p>
          <p><strong>Time:</strong> ${alert.createdAt}</p>
        `,
      });
    } catch (error) {
      console.error('Email alert failed:', error);
    }
  }

  async sendSmsAlert(alert: any) {
    try {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      if (!accountSid || !authToken) {
        console.warn('Twilio not configured, skipping SMS');
        return;
      }

      const client = require('twilio')(accountSid, authToken);
      await client.messages.create({
        body: `DriveGuard Alert: ${alert.severity.toUpperCase()} - ${alert.alertType}. ${alert.message || ''} Location: ${alert.location || 'Unknown'}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: process.env.ALERT_EMAIL, // Would be emergency contact in production
      });
    } catch (error) {
      console.error('SMS alert failed:', error);
    }
  }

  async getAlertStats() {
    const alerts = await this.prisma.alert.groupBy({
      by: ['alertType'],
      _count: true,
    });
    return alerts;
  }
}
