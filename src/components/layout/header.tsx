import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { HeaderClient } from "@/components/layout/header-client";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { CartDrawer } from "@/components/layout/cart-drawer";

/** Server-side header: loads menus + site settings, renders client shell. */
export async function Header() {
  const [settings, menuItems, announcement] = await Promise.all([
    getSettings(),
    prisma.menuItem.findMany({
      where: { location: "header", isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.announcementBar.findFirst({ where: { isActive: true } }),
  ]);

  const site = settings.site as { name?: string; logo?: string | null; logoDark?: string | null };
  const headerSettings = settings.header as { announcementEnabled?: boolean } | undefined;

  return (
    <>
      {headerSettings?.announcementEnabled !== false && announcement && (
        <AnnouncementBar text={announcement.text} link={announcement.link} />
      )}
      <HeaderClient
        logo={site.logo}
        logoDark={site.logoDark}
        siteName={site.name || "ISSAM IT STORE"}
        navItems={menuItems.map((m) => ({ label: m.label, url: m.url }))}
      />
      <CartDrawer />
    </>
  );
}
