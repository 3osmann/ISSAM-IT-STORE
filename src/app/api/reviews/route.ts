import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validations";
import { getSettings } from "@/lib/settings";
import { rateLimit, ipKey } from "@/lib/rate-limit";

/** POST /api/reviews — submit a product review (authenticated). */
export async function POST(req: Request) {
  const allowed = await rateLimit(ipKey(req, "review"), 5, 60_000);
  if (!allowed) return NextResponse.json({ message: "Too many requests. Please slow down." }, { status: 429 });

  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ message: "Please sign in to write a review." }, { status: 401 });
  }

  const settings = await getSettings();
  const store = settings.store as { reviewsEnabled?: boolean; autoApproveReviews?: boolean } | undefined;
  if (store?.reviewsEnabled === false) {
    return NextResponse.json({ message: "Reviews are currently disabled." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: parsed.error.errors[0]?.message || "Invalid input" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const { productId, rating, title, comment } = parsed.data;
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return NextResponse.json({ message: "Product not found" }, { status: 404 });

    const existing = await prisma.review.findUnique({ where: { userId_productId: { userId: user.id, productId } } });
    if (existing) return NextResponse.json({ message: "You already reviewed this product." }, { status: 409 });

    const status = store?.autoApproveReviews ? "APPROVED" : "PENDING";

    await prisma.review.create({
      data: {
        userId: user.id,
        productId,
        rating,
        title,
        comment,
        status: status as never,
        isVerified: true,
      },
    });

    // Recompute average rating for the product
    const agg = await prisma.review.aggregate({
      where: { productId, status: "APPROVED" },
      _avg: { rating: true },
      _count: true,
    });
    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: agg._avg.rating ?? 0,
        ratingCount: agg._count,
      },
    });

    return NextResponse.json({ ok: true, approved: status === "APPROVED" });
  } catch {
    return NextResponse.json({ message: "Something went wrong." }, { status: 500 });
  }
}
