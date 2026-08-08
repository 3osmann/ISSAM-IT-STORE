"use client";

import { AnimatedCounter } from "@/components/animations/animated-counter";
import { AnimatedBadge } from "@/components/animations/animated-badge";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { useLocale } from "@/components/providers/locale-provider";
import { cn, discountPercent, formatCurrency } from "@/lib/utils";

type Props = {
  price?: number;
  value?: number;
  compareAtPrice?: number | null;
  compareAt?: number | null;
  flashPrice?: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
};

/**
 * Animated price: the sale price smoothly counts to its value, and the
 * discount badge pops in when a discount is present. Falls back to a static
 * render for reduced motion or when the "price" feature is disabled.
 */
export function AnimatedPrice({ price, value, compareAtPrice, compareAt, flashPrice, size = "md", className }: Props) {
  const { features } = useProductAnimation();
  const { locale } = useLocale();
  const animated = features.price;

  const salePrice = flashPrice ?? price ?? value ?? 0;
  const originalPrice = compareAtPrice ?? compareAt ?? null;
  const off = discountPercent(salePrice, originalPrice);

  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-2xl",
  };

  const format = (v: number) => formatCurrency(v, "USD", locale);

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)} dir="ltr">
      {animated ? (
        <span className={cn("font-bold text-primary", sizes[size])}>
          <AnimatedCounter value={salePrice} format={format} />
        </span>
      ) : (
        <span className={cn("font-bold text-primary", sizes[size])}>{format(salePrice)}</span>
      )}
      {originalPrice != null && originalPrice > salePrice && (
        <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-base" : "text-xs")}>
          {format(originalPrice)}
        </span>
      )}
      {off != null && (
        <AnimatedBadge kind="pop" className={cn("rounded-full bg-destructive/10 px-1.5 py-0.5 font-semibold text-destructive", size === "sm" ? "text-[10px]" : "text-xs")}>
          -{off}%
        </AnimatedBadge>
      )}
    </div>
  );
}
