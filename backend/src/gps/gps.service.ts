import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class GpsService {
  constructor(
    private prisma: PrismaService,
    private eventsGateway: EventsGateway,
  ) {}

  async updateLocation(dto: {
    driverId: string;
    latitude: number;
    longitude: number;
    speed?: number;
    heading?: number;
  }) {
    const location = await this.prisma.gPSLocation.create({
      data: {
        driverId: dto.driverId,
        latitude: dto.latitude,
        longitude: dto.longitude,
        speed: dto.speed,
        heading: dto.heading,
      },
    });

    this.eventsGateway.emitLocationUpdate(dto.driverId, location);
    return location;
  }

  async getCurrentLocation(driverId: string) {
    const location = await this.prisma.gPSLocation.findFirst({
      where: { driverId },
      orderBy: { timestamp: 'desc' },
    });
    return location;
  }

  async getLocationHistory(driverId: string, hours: number = 24) {
    const startDate = new Date();
    startDate.setHours(startDate.getHours() - hours);

    return this.prisma.gPSLocation.findMany({
      where: {
        driverId,
        timestamp: { gte: startDate },
      },
      orderBy: { timestamp: 'asc' },
    });
  }

  async getAllCurrentLocations() {
    const drivers = await this.prisma.driver.findMany({
      include: {
        locations: {
          orderBy: { timestamp: 'desc' },
          take: 1,
        },
        user: { select: { name: true } },
      },
    });

    return drivers
      .filter((d) => d.locations.length > 0)
      .map((d) => ({
        driverId: d.id,
        driverName: d.user.name,
        latitude: d.locations[0].latitude,
        longitude: d.locations[0].longitude,
        speed: d.locations[0].speed,
        timestamp: d.locations[0].timestamp,
      }));
  }
}
