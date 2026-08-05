import { prisma } from "@/lib/prisma";
import { MessagesManager } from "@/components/admin/messages/messages-manager";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <MessagesManager
      messages={messages.map((m) => ({ id: m.id, name: m.name, email: m.email, phone: m.phone, subject: m.subject, message: m.message, isRead: m.isRead, createdAt: m.createdAt }))}
    />
  );
}
