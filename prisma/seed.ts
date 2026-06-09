// write a code to seed permissions to the database using prisma
import { prisma } from "../src/config/prisma";
import { Permissions } from "../src/constants/permissions";

async function seedPermissions() {
  for (const permission of Permissions) {
    await prisma.permission.upsert({
      where: { name: permission },
      update: {},
      create: { name: permission },
    });
  }
}

seedPermissions()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

export {};
