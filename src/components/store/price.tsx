import { cn, discountPercent, formatCurrency } from "@/lib/utils";

type Props = {
  price?: number;
  value?: number;
  compareAtPrice?: number | null;
  compareAt?: number | null;
  flashPrice?: number | null;
  currency?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function Price({ price, value, compareAtPrice, compareAt, flashPrice, currency = "USD", size = "md", className }: Props) {
  const salePrice = flashPrice ?? price ?? value ?? 0;
  const originalPrice = compareAtPrice ?? compareAt ?? null;
  const off = discountPercent(salePrice, originalPrice);

  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-2xl",
  };

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)} dir="ltr">
      <span className={cn("font-bold text-primary", sizes[size])}>{formatCurrency(salePrice, currency)}</span>
      {(originalPrice && originalPrice > salePrice) && (
        <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-base" : "text-xs")}>
          {formatCurrency(originalPrice, currency)}
        </span>
      )}
      {off && (
        <span className={cn("rounded-full bg-destructive/10 px-1.5 py-0.5 font-semibold text-destructive", size === "sm" ? "text-[10px]" : "text-xs")}>
          -{off}%
        </span>
      )}
    </div>
  );
}
