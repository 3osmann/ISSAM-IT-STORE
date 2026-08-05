import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buildMetadata, APP_NAME } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return buildMetadata({ title: "Post not found", description: "Post not found." });
  return buildMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || undefined,
    path: `/blog/${post.slug}`,
    openGraph: post.coverImage ? { images: [{ url: post.coverImage, alt: post.title }] } : undefined,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { category: true, comments: { where: { approved: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!post) notFound();

  // Increment view count (fire and forget)
  void prisma.blogPost.update({ where: { id: post.id }, data: { viewCount: { increment: 1 } } });

  const related = await prisma.blogPost.findMany({
    where: { published: true, id: { not: post.id }, categoryId: post.categoryId },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: { id: true, title: true, slug: true, coverImage: true, publishedAt: true },
  });

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link href="/blog" className="text-sm font-medium text-primary hover:underline">
        ← Back to blog
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {post.category && <Badge variant="soft">{post.category.name}</Badge>}
        <span className="text-sm text-muted-foreground">{formatDate(post.publishedAt)}</span>
        <span className="text-sm text-muted-foreground">· {post.viewCount} views</span>
      </div>

      <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">{post.title}</h1>

      {post.author && (
        <div className="mt-6 flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary/10 text-primary">{post.author.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-semibold">{post.author}</p>
            <p className="text-xs text-muted-foreground">{APP_NAME}</p>
          </div>
        </div>
      )}

      {post.coverImage && (
        <div className="mt-8 overflow-hidden rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.coverImage} alt={post.title} className="w-full object-cover" />
        </div>
      )}

      <div className="prose prose-slate mt-8 max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: post.content }} />

      {post.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-muted px-3 py-1 text-xs">#{tag}</span>
          ))}
        </div>
      )}

      {/* Comments */}
      <section className="mt-12 border-t pt-8">
        <h2 className="mb-4 font-heading text-xl font-bold">Comments ({post.comments.length})</h2>
        {post.comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet. Be the first to share your thoughts!</p>
        ) : (
          <div className="space-y-4">
            {post.comments.map((c) => (
              <div key={c.id} className="rounded-xl border p-4">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-sm font-semibold">{c.author}</p>
                  <span className="text-xs text-muted-foreground">{formatDate(c.createdAt)}</span>
                </div>
                <p className="text-sm text-muted-foreground">{c.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-12 border-t pt-8">
          <h2 className="mb-4 font-heading text-xl font-bold">Related Articles</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} href={`/blog/${r.slug}`} className="group overflow-hidden rounded-xl border transition hover:border-primary/40">
                <div className="aspect-[16/10] bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.coverImage || "/placeholder.png"} alt={r.title} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <p className="line-clamp-2 p-3 text-sm font-semibold group-hover:text-primary">{r.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
