"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { MessageSquare, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/store/rating";

type ReviewData = {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  status: string;
  createdAt: Date;
  productName: string;
  productSlug: string;
  productImage: string | null;
};

export function ReviewsList({ reviews, emptyLabel }: { reviews: ReviewData[]; emptyLabel: string }) {
  if (!reviews.length) {
    return (
      <div className="glass-card flex flex-col items-center py-20 text-center">
        <MessageSquare className="mb-4 h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">{emptyLabel}</p>
        <Link href="/products" className="mt-6 font-semibold text-primary hover:underline">
          Browse products →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((r, i) => (
        <motion.div key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <Link href={`/product/${r.productSlug}`} className="flex items-center gap-3 hover:opacity-80">
              <div className="h-12 w-12 overflow-hidden rounded-lg bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.productImage || "/placeholder.png"} alt={r.productName} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <p className="font-medium">{r.productName}</p>
            </Link>
            <Badge variant={r.status === "APPROVED" ? "success" : r.status === "REJECTED" ? "destructive" : "warning"}>
              {r.status.toLowerCase()}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Rating value={r.rating} />
            <span className="text-sm font-semibold">{r.rating}/5</span>
            <span className="text-xs text-muted-foreground">· {new Date(r.createdAt).toLocaleDateString()}</span>
          </div>
          {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
          {r.comment && <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>}
        </motion.div>
      ))}
    </div>
  );
}
