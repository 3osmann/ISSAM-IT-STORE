import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { NotificationsList } from "@/components/account/notifications-list";

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const sp = await searchParams;
  const t = await getDictionary(resolveLocale(sp.locale));
  const user = await getCurrentUser();
  if (!user) return null;

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-bold">{t.account.notifications}</h1>
      <NotificationsList
        notifications={notifications.map((n) => ({ id: n.id, title: n.title, message: n.message, link: n.link, isRead: n.isRead, createdAt: n.createdAt }))}
        emptyLabel={t.account.noNotifications}
      />
    </div>
  );
}
