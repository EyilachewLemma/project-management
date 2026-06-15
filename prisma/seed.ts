import { prisma } from "../src/config/prisma";
import { logger } from "../src/config/logger";
import { PERMISSIONS } from "../src/modules/rbac/permissions";

async function seedPermissionsAndRoles() {
  logger.info("Starting RBAC seed...");

  await prisma.$transaction(async (tx) => {
    const permissions = Object.values(PERMISSIONS);
    logger.info(`Seeding ${permissions.length} permissions...`);
    await tx.permission.createMany({
      data: permissions.map((name) => ({ name })),
      skipDuplicates: true,
    });

    logger.info("Creating Admin role...");

    const adminRole = await tx.role.create({
      data: { name: "Admin", description: "Administrator role" },
      select: { id: true },
    });

    logger.info("Fetching all permissions...");

    const allPermissions = await tx.permission.findMany({
      select: { id: true },
    });

    logger.info(`Assigning ${allPermissions.length} permissions to Admin role...`,);

    await tx.rolePermission.createMany({
      data: allPermissions.map((permission) => ({
        roleId: adminRole.id,
        permissionId: permission.id,
      })),
      skipDuplicates: true,
    });
  });

  logger.info("RBAC seed completed successfully.");
}

async function main() {
  try {
    await seedPermissionsAndRoles();
  } catch (error) {
    logger.error(`Permissions and role seeding failed: ${error instanceof Error ? error.message : String(error)}`,);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
