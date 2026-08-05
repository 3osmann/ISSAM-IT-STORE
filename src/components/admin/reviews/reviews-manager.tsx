"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Check, Loader2, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/store/rating";
import { setReviewStatus, deleteReview } from "@/actions/admin";
import { cn } from "@/lib/utils";

type Row = { id: string; rating: number; title: string | null; comment: string | null; status: string; createdAt: Date; userName: string; productName: string; productSlug: string };

const STATUS_STYLES: Record<string, { label: string; cls: string; variant: "soft" | "success" | "accent" | "secondary" }> = {
  APPROVED: { label: "Approved", cls: "text-emerald-500", variant: "success" },
  PENDING: { label: "Pending", cls: "text-amber-500", variant: "soft" },
  REJECTED: { label: "Rejected", cls: "text-red-500", variant: "secondary" },
};

export function ReviewsManager({ reviews }: { reviews: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const counts = {
    all: reviews.length,
    pending: reviews.filter((r) => r.status === "PENDING").length,
    approved: reviews.filter((r) => r.status === "APPROVED").length,
    rejected: reviews.filter((r) => r.status === "REJECTED").length,
  };

  function setStatus(id: string, status: "APPROVED" | "REJECTED" | "PENDING") {
    startTransition(async () => {
      await setReviewStatus(id, status);
      toast.success("Review updated");
      router.refresh();
    });
  }

  function del(id: string) {
    if (!confirm("Delete this review?")) return;
    startTransition(async () => {
      await deleteReview(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "All", count: counts.all, cls: "" },
          { label: "Pending", count: counts.pending, cls: "text-amber-500" },
          { label: "Approved", count: counts.approved, cls: "text-emerald-500" },
          { label: "Rejected", count: counts.rejected, cls: "text-red-500" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <p className={cn("font-heading text-2xl font-bold", s.cls)}>{s.count}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        {reviews.map((r) => (
          <Card key={r.id} className={cn(r.status === "PENDING" && "border-amber-400/40 bg-amber-500/5")}>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Rating value={r.rating} size={14} />
                    <Badge variant={STATUS_STYLES[r.status]?.variant}>{STATUS_STYLES[r.status]?.label ?? r.status}</Badge>
                  </div>
                  {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
                  <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {r.userName} · on{" "}
                    <Link href={`/products/${r.productSlug}`} className="text-primary hover:underline">
                      {r.productName}
                    </Link>{" "}
                    · {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="outline" size="icon" className="h-8 w-8 text-emerald-500" onClick={() => setStatus(r.id, "APPROVED")} disabled={pending || r.status === "APPROVED"} title="Approve">
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" className="h-8 w-8 text-red-500" onClick={() => setStatus(r.id, "REJECTED")} disabled={pending || r.status === "REJECTED"} title="Reject">
                    <X className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => del(r.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {reviews.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No reviews yet.</p>}
      </div>
    </div>
  );
}
