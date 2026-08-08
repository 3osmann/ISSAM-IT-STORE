"use client";

import type { HTMLAttributes } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { cn } from "@/lib/utils";

/**
 * Premium skeleton block with a shimmer sweep. Falls back to a plain pulse
 * when the admin disables skeleton animations or for reduced motion.
 */
export function AnimatedSkeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { features } = useProductAnimation();
  return <div className={cn(features.skeleton ? "shimmer" : "animate-pulse", "rounded-md bg-muted", className)} {...props} />;
}

/** Skeleton card matching the product card layout. */
export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border bg-card", className)}>
      <AnimatedSkeleton className="aspect-square rounded-none border-b" />
      <div className="space-y-2.5 p-4">
        <AnimatedSkeleton className="h-3 w-1/3" />
        <AnimatedSkeleton className="h-4 w-4/5" />
        <AnimatedSkeleton className="h-3 w-2/5" />
        <div className="flex items-center gap-2 pt-1.5">
          <AnimatedSkeleton className="h-9 flex-1" />
          <AnimatedSkeleton className="h-9 w-10" />
        </div>
      </div>
    </div>
  );
}

/** Grid of skeleton product cards (grid + list compatible). */
export function ProductGridSkeleton({ count = 8, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Inline skeleton row used by search / list results. */
export function RowSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-xl p-2", className)}>
      <AnimatedSkeleton className="h-14 w-14 shrink-0 rounded-lg" />
      <div className="flex-1 space-y-2">
        <AnimatedSkeleton className="h-3 w-2/3" />
        <AnimatedSkeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}
