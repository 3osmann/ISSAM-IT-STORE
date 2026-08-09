/**
 * One-time script — adds the Development services section to an existing database.
 * Usage: npx tsx scripts/add-development.ts
 *
 * Adds:
 *  - "development" homepage section (if missing)
 *  - "Development" menu items for header / footer / mobile (if missing)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("⚙️  Adding Development section to ISSAM IT STORE...");

  const existingSection = await prisma.homepageSection.findFirst({ where: { type: "development" } });
  if (!existingSection) {
    const maxOrder = await prisma.homepageSection.aggregate({ _max: { sortOrder: true } });
    await prisma.homepageSection.create({
      data: { type: "development", title: "Development", data: {}, sortOrder: (maxOrder._max.sortOrder ?? 0) + 1 },
    });
    console.log("  ✅ Homepage section 'development' added.");
  } else {
    console.log("  ℹ️  Homepage section 'development' already exists — skipped.");
  }

  const menuItems: Array<{ label: string; url: string; location: string; sortOrder: number }> = [
    { label: "Development", url: "/services", location: "header", sortOrder: 7 },
    { label: "Development Services", url: "/services", location: "footer", sortOrder: 6 },
    { label: "Development", url: "/services", location: "mobile", sortOrder: 5 },
  ];

  for (const item of menuItems) {
    const exists = await prisma.menuItem.findFirst({ where: { url: item.url, location: item.location } });
    if (!exists) {
      await prisma.menuItem.create({ data: item });
      console.log(`  ✅ Menu item '${item.label}' (${item.location}) added.`);
    } else {
      console.log(`  ℹ️  Menu item '${item.label}' (${item.location}) already exists — skipped.`);
    }
  }

  console.log("🎉 Done! The Development section is now live.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
