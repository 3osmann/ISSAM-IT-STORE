import { prisma } from "@/lib/prisma";
import { SubscribersManager } from "@/components/admin/subscribers/subscribers-manager";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  return (
    <SubscribersManager
      subscribers={subscribers.map((s) => ({ id: s.id, email: s.email, isActive: s.isActive, createdAt: s.createdAt }))}
    />
  );
}
