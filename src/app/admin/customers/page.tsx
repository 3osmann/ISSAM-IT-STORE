import { prisma } from "@/lib/prisma";
import { CustomersTable } from "@/components/admin/customers/customers-table";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: { in: ["CUSTOMER", "MANAGER"] } },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } }, orders: { select: { total: true } } },
  });
  return (
    <CustomersTable
      customers={customers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt,
        orderCount: u._count.orders,
        spent: u.orders.reduce((a, o) => a + Number(o.total), 0),
      }))}
    />
  );
}
