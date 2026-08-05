"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BadgeCheck, Star } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useSession } from "next-auth/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Rating } from "@/components/store/rating";
import { formatDate, timeAgo, cn } from "@/lib/utils";
import { reviewSchema } from "@/lib/validations";

type Review = {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  userName: string;
  createdAt: Date;
  isVerified: boolean;
};

export function ProductTabs({
  description,
  shortDescription,
  reviews,
  rating,
  ratingCount,
  productId,
  productName,
}: {
  description: string | null;
  shortDescription: string | null;
  reviews: Review[];
  rating: number;
  ratingCount: number;
  productId: string;
  productName: string;
}) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof reviewSchema>>({ resolver: zodResolver(reviewSchema), defaultValues: { productId, rating: 5 } });

  const rate = watch("rating");

  async function onSubmit(values: z.infer<typeof reviewSchema>) {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await res.json().catch(() => ({}));
    if (json.ok) {
      toast.success("Review submitted — thank you!");
      reset({ productId, rating: 5 });
      queryClient.invalidateQueries({ queryKey: ["product", productId] });
    } else {
      toast.error(json.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <Tabs defaultValue="description">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
        <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
      </TabsList>

      <TabsContent value="description" className="mt-6">
        <div className="prose-store max-w-none">
          {description ? (
            <div dangerouslySetInnerHTML={{ __html: description }} />
          ) : (
            <p>{shortDescription || "No description available for this product yet."}</p>
          )}
        </div>
      </TabsContent>

      <TabsContent value="reviews" className="mt-6">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Summary */}
          <div className="rounded-2xl border bg-card p-6 text-center">
            <div className="font-heading text-5xl font-black text-primary">{Number(rating).toFixed(1)}</div>
            <div className="mt-2 flex justify-center">
              <Rating value={Number(rating)} showCount={false} size={18} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Based on {ratingCount} reviews</p>
          </div>

          {/* Reviews list */}
          <div className="space-y-4">
            {reviews.length === 0 && (
              <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No reviews yet — be the first!</p>
            )}
            {reviews.map((r) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{r.userName}</span>
                      {r.isVerified && (
                        <span className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                          <BadgeCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </div>
                    <Rating value={r.rating} showCount={false} size={13} className="mt-1" />
                  </div>
                  <span className="text-xs text-muted-foreground">{timeAgo(r.createdAt)}</span>
                </div>
                {r.title && <p className="mt-3 text-sm font-semibold">{r.title}</p>}
                {r.comment && <p className="mt-1 text-sm leading-6 text-muted-foreground">{r.comment}</p>}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Write a review */}
        <div className="mt-10 rounded-2xl border bg-card p-6">
          <h3 className="font-heading text-lg font-bold">Write a Review</h3>
          {!session ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Please <a href="/auth/login" className="font-semibold text-primary underline">sign in</a> to write a review.
            </p>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium">Your rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button" onClick={() => setValue("rating", s)} aria-label={`${s} stars`}>
                      <Star className={cn("h-7 w-7 transition-colors", s <= rate ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />
                    </button>
                  ))}
                </div>
                {errors.rating && <p className="mt-1 text-xs text-destructive">{errors.rating.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Input placeholder="Review title (optional)" {...register("title")} />
                </div>
                <div>
                  <Input value={productName} disabled className="opacity-60" />
                </div>
              </div>
              <Textarea placeholder="Share your experience with this product…" rows={4} {...register("comment")} />
              {errors.comment && <p className="text-xs text-destructive">{errors.comment.message}</p>}
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting…" : "Submit Review"}
              </Button>
            </form>
          )}
        </div>
      </TabsContent>

      <TabsContent value="shipping" className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border p-6">
            <h4 className="font-heading font-bold">Shipping</h4>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Express delivery within 24 hours</li>
              <li>Standard delivery in 3–5 business days</li>
              <li>Free shipping on orders over $100</li>
              <li>Cash on delivery available nationwide</li>
            </ul>
          </div>
          <div className="rounded-2xl border p-6">
            <h4 className="font-heading font-bold">Returns</h4>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>14 days to return unopened products</li>
              <li>30 days for defective items</li>
              <li>Full refund to original payment method</li>
              <li>Official warranty on every product</li>
            </ul>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
