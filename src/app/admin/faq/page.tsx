import { prisma } from "@/lib/prisma";
import { FaqManager } from "@/components/admin/content/faq-manager";

export const dynamic = "force-dynamic";

export default async function AdminFaqPage() {
  const faqs = await prisma.faq.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return (
    <FaqManager
      faqs={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, category: f.category, isActive: f.isActive, sortOrder: f.sortOrder }))}
    />
  );
}
