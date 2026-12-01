import "./load-env";
import { prisma } from "../../src/server/db/prisma";
import { type SystemRoleKey } from "../../src/server/authz/permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "../../src/server/authz/role-presets";
import { PROFILE_DIMENSIONS_SEED } from "./presets";

async function seedSystemData() {
  console.log("Seeding 8 Dimensi Profil Lulusan & 10 Nilai P5RA...");
  for (const dim of PROFILE_DIMENSIONS_SEED) {
    await prisma.profileDimension.upsert({
      where: { code: dim.code },
      update: {
        group: dim.group,
        name: dim.name,
        description: dim.description,
        order: dim.order,
      },
      create: dim,
    });
  }

  console.log("Seeding System Roles (Admin = akses penuh)...");
  const roleEntries = Object.entries(DEFAULT_ROLE_PERMISSIONS) as Array<
    [SystemRoleKey, (typeof DEFAULT_ROLE_PERMISSIONS)[SystemRoleKey]]
  >;

  for (const [key, config] of roleEntries) {
    const existing = await prisma.role.findFirst({
      where: { schoolId: null, key },
    });

    if (existing) {
      await prisma.role.update({
        where: { id: existing.id },
        data: {
          name: config.name,
          description: config.description,
          permissions: config.permissions,
          isSystem: true,
        },
      });
    } else {
      await prisma.role.create({
        data: {
          schoolId: null,
          key,
          name: config.name,
          description: config.description,
          permissions: config.permissions,
          isSystem: true,
        },
      });
    }
  }

  console.log("Seed selesai!");
}

seedSystemData()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
