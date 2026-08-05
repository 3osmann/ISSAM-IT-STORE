import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { buildMetadata, APP_NAME } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: `Blog — ${APP_NAME}`,
    description: "Latest tech news, guides and store updates.",
  });
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const sp = await searchParams;
  const locale = resolveLocale(sp.locale);
  const t = await getDictionary(locale);

  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { category: true },
    take: 30,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="font-heading text-4xl font-bold">{t.nav.blog}</h1>
        <p className="mt-3 text-muted-foreground">Tech insights, buying guides & store news</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="group overflow-hidden rounded-2xl border bg-card transition hover:border-primary/40 hover:shadow-glow">
            <div className="aspect-[16/10] overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.coverImage || "/placeholder.png"}
                alt={post.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="space-y-3 p-5">
              <div className="flex items-center gap-2">
                {post.category && <Badge variant="soft">{post.category.name}</Badge>}
                <span className="text-xs text-muted-foreground">{formatDate(post.publishedAt)}</span>
              </div>
              <h2 className="line-clamp-2 font-heading text-lg font-bold group-hover:text-primary">{post.title}</h2>
              {post.excerpt && <p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>}
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="text-xs text-muted-foreground">#{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
