import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@driveguard.com' },
    update: {},
    create: {
      email: 'admin@driveguard.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'admin',
    },
  });

  const driver = await prisma.user.upsert({
    where: { email: 'driver@test.com' },
    update: {},
    create: {
      email: 'driver@test.com',
      password: hashedPassword,
      name: 'Test Driver',
      role: 'driver',
    },
  });

  await prisma.driver.upsert({
    where: { licenseNumber: 'LIC-001' },
    update: {},
    create: {
      userId: driver.id,
      licenseNumber: 'LIC-001',
      vehicleId: 'VEH-001',
      phone: '+94771234567',
      emergencyContact: '+94779876543',
    },
  });

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
