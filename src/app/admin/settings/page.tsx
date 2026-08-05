import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { SettingsManager } from "@/components/admin/settings/settings-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, menuItems, announcements] = await Promise.all([
    getSettings(),
    prisma.menuItem.findMany({ orderBy: [{ location: "asc" }, { sortOrder: "asc" }], include: { children: { orderBy: { sortOrder: "asc" } } } }),
    prisma.announcementBar.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <SettingsManager
      settings={settings}
      menuItems={menuItems.map((m) => ({
        id: m.id,
        label: m.label,
        url: m.url,
        icon: m.icon,
        location: m.location,
        isActive: m.isActive,
        sortOrder: m.sortOrder,
        parentId: m.parentId,
      }))}
      announcements={announcements.map((a) => ({ id: a.id, text: a.text, link: a.link, isActive: a.isActive }))}
    />
  );
}
