import { prisma } from "@/lib/prisma";
import { BlogManager } from "@/components/admin/content/blog-manager";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const [posts, categories] = await Promise.all([
    prisma.blogPost.findMany({
      orderBy: { publishedAt: "desc" },
      include: { category: { select: { id: true, name: true } } },
    }),
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <BlogManager
      posts={posts.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        content: p.content,
        coverImage: p.coverImage,
        author: p.author,
        tags: p.tags,
        published: p.published,
        publishedAt: p.publishedAt,
        categoryId: p.categoryId,
        categoryName: p.category?.name ?? null,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
      }))}
      categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
    />
  );
}
