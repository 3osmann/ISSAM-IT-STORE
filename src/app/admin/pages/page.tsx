import { prisma } from "@/lib/prisma";
import { PagesManager } from "@/components/admin/content/pages-manager";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const pages = await prisma.page.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <PagesManager
      pages={pages.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        content: p.content,
        contentHtml: p.contentHtml,
        isActive: p.isActive,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        updatedAt: p.updatedAt,
      }))}
    />
  );
}
