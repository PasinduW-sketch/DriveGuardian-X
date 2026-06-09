import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DriversService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.driver.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  async findOne(id: string) {
    const driver = await this.prisma.driver.findUnique({
      where: { id },
      include: { user: true, sessions: { take: 10, orderBy: { startTime: 'desc' } } },
    });
    if (!driver) throw new NotFoundException('Driver not found');
    return driver;
  }

  async create(dto: { userId: string; licenseNumber: string; vehicleId?: string; phone?: string }) {
    return this.prisma.driver.create({
      data: {
        userId: dto.userId,
        licenseNumber: dto.licenseNumber,
        vehicleId: dto.vehicleId,
        phone: dto.phone,
      },
      include: { user: true },
    });
  }

  async update(id: string, dto: { licenseNumber?: string; vehicleId?: string; phone?: string }) {
    const driver = await this.prisma.driver.findUnique({ where: { id } });
    if (!driver) throw new NotFoundException('Driver not found');
    return this.prisma.driver.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const driver = await this.prisma.driver.findUnique({ where: { id } });
    if (!driver) throw new NotFoundException('Driver not found');
    return this.prisma.driver.delete({ where: { id } });
  }
}
