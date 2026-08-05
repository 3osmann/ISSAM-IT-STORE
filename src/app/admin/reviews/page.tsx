import { prisma } from "@/lib/prisma";
import { ReviewsManager } from "@/components/admin/reviews/reviews-manager";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { user: { select: { name: true, email: true } }, product: { select: { name: true, slug: true } } },
  });
  return (
    <ReviewsManager
      reviews={reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        status: r.status,
        createdAt: r.createdAt,
        userName: r.user?.name ?? r.user?.email ?? "Guest",
        productName: r.product.name,
        productSlug: r.product.slug,
      }))}
    />
  );
}
