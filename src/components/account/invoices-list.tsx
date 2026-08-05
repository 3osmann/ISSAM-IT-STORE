"use client";

import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/store/price";
import { useT } from "@/components/providers/locale-provider";

type InvoiceData = {
  id: string;
  orderNumber: string;
  total: number;
  createdAt: Date;
  paymentMethod: string;
  paymentStatus: string;
};

export function InvoicesList({ invoices }: { invoices: InvoiceData[] }) {
  const t = useT();

  if (!invoices.length) {
    return (
      <div className="glass-card flex flex-col items-center py-20 text-center">
        <FileText className="mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">{t("account.noOrders")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {invoices.map((inv, i) => (
        <motion.div key={inv.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass-card flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono font-bold">#{inv.orderNumber}</p>
              <p className="text-xs text-muted-foreground">{new Date(inv.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant={inv.paymentStatus === "PAID" ? "success" : "warning"}>{inv.paymentMethod} · {inv.paymentStatus}</Badge>
            <Price value={inv.total} className="font-semibold" />
            <Button asChild size="sm" variant="outline">
              <a href={`/api/invoices/${inv.id}`} download>{t("order.downloadInvoice")}</a>
            </Button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
