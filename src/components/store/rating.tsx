import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({ value, count, size = 14, showCount = true, className }: { value: number; count?: number; size?: number; showCount?: boolean; className?: string }) {
  const full = Math.floor(value);
  const hasHalf = value - full >= 0.25 && value - full < 0.75;
  const rounded = Math.round(value);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="relative inline-flex">
            <Star className={cn("text-muted-foreground/30", hasHalf && i === full + 1 && "absolute")} size={size} fill="currentColor" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: i <= full ? "100%" : hasHalf && i === full + 1 ? "50%" : "0%" }}>
              <Star className="text-amber-400" size={size} fill="currentColor" />
            </span>
          </span>
        ))}
      </div>
      {showCount && typeof count === "number" && <span className="text-xs text-muted-foreground">({count})</span>}
    </div>
  );
}
