import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { ReviewsList } from "@/components/account/reviews-list";

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const sp = await searchParams;
  const t = await getDictionary(resolveLocale(sp.locale));
  const user = await getCurrentUser();
  if (!user) return null;

  const reviews = await prisma.review.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { product: { select: { name: true, slug: true, images: { orderBy: { position: "asc" }, take: 1 } } } },
  });

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-bold">{t.account.reviews}</h1>
      <ReviewsList
        reviews={reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          title: r.title,
          comment: r.comment,
          status: r.status,
          createdAt: r.createdAt,
          productName: r.product.name,
          productSlug: r.product.slug,
          productImage: r.product.images[0]?.url ?? null,
        }))}
        emptyLabel={t.account.noReviews}
      />
    </div>
  );
}
