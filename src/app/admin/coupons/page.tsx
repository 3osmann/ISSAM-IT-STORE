import { prisma } from "@/lib/prisma";
import { CouponsManager } from "@/components/admin/catalog/coupons-manager";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <CouponsManager
      coupons={coupons.map((c) => ({
        id: c.id,
        code: c.code,
        type: c.type,
        value: Number(c.value),
        minOrder: c.minOrder ? Number(c.minOrder) : null,
        maxDiscount: c.maxDiscount ? Number(c.maxDiscount) : null,
        usageLimit: c.usageLimit,
        usedCount: c.usedCount,
        isActive: c.isActive,
        startsAt: c.startsAt,
        expiresAt: c.expiresAt,
      }))}
    />
  );
}
