import { prisma } from "@/lib/prisma";
import { InventoryTable } from "@/components/admin/inventory/inventory-table";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage() {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    orderBy: { stock: "asc" },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
  return (
    <InventoryTable
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        lowStockThreshold: p.lowStockThreshold ?? 5,
        price: Number(p.price),
        image: p.images[0]?.url ?? null,
        soldCount: p.soldCount,
      }))}
    />
  );
}
