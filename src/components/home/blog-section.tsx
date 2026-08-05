import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ArrowRight } from "lucide-react";
import { Reveal, Interactive } from "@/components/motion/primitives";
import { SectionHeading } from "@/components/store/section-heading";
import { formatDate } from "@/lib/utils";

type Post = { title: string; slug: string; excerpt: string | null; coverImage: string | null; publishedAt: Date; category?: { name: string } | null };

export function BlogSection({ posts, title, subtitle }: { posts: Post[]; title?: string; subtitle?: string }) {
  if (posts.length === 0) return null;
  return (
    <section className="container-tight py-14">
      <SectionHeading title={title || "Latest News"} subtitle={subtitle} link={{ label: "Read the blog", href: "/blog" }} />
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {posts.map((post, i) => (
          <Reveal key={post.slug} delay={i * 0.08}>
            <Interactive className="h-full">
              <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow hover:shadow-card-hover">
                <div className="relative aspect-video overflow-hidden bg-muted">
                  {post.coverImage ? (
                    <Image src={post.coverImage} alt={post.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-primary/30 to-accent/30" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {post.category && <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">{post.category.name}</span>}
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" /> {formatDate(post.publishedAt)}
                    </span>
                  </div>
                  <h3 className="mt-3 line-clamp-2 font-heading text-base font-bold leading-snug transition-colors group-hover:text-primary">
                    {post.title}
                  </h3>
                  {post.excerpt && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>}
                  <span className="mt-auto flex items-center gap-1 pt-3 text-sm font-semibold text-primary">
                    Read more <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Interactive>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
