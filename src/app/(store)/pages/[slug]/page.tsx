import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await prisma.page.findUnique({ where: { slug } });
  return buildMetadata({
    title: page?.seoTitle || page?.title || "Page",
    description: page?.seoDescription || page?.content?.slice(0, 160) || undefined,
    path: `/${slug}`,
  });
}

export default async function PageView({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ locale?: string }> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const t = await getDictionary(resolveLocale(sp.locale));
  const page = await prisma.page.findUnique({ where: { slug } });
  if (!page || !page.isActive) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="mb-6 font-heading text-4xl font-bold">{page.title}</h1>
      <div className="prose prose-slate max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: page.contentHtml || `<p>${page.content || ""}</p>` }} />
    </div>
  );
}
