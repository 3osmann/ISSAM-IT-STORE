import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n";
import { resolveLocale } from "@/lib/server";
import { InvoicesList } from "@/components/account/invoices-list";

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ locale?: string }> }) {
  const sp = await searchParams;
  const t = await getDictionary(resolveLocale(sp.locale));
  const user = await getCurrentUser();
  if (!user) return null;

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, orderNumber: true, total: true, createdAt: true, paymentMethod: true, paymentStatus: true },
  });

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-bold">{t.account.invoices}</h1>
      <InvoicesList
        invoices={orders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          total: Number(o.total),
          createdAt: o.createdAt,
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
        }))}
      />
    </div>
  );
}
