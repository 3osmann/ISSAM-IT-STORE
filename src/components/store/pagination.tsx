import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({ page, pages, baseUrl }: { page: number; pages: number; baseUrl: string }) {
  if (pages <= 1) return null;

  const items: Array<number | "…"> = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) items.push(i);
    else if (items[items.length - 1] !== "…") items.push("…");
  }

  const hrefFor = (p: number) => {
    const url = new URL(baseUrl, "http://localhost");
    url.searchParams.set("page", String(p));
    return `${url.pathname}${url.search}`;
  };

  return (
    <nav className="flex items-center justify-center gap-1.5 pt-8">
      <Link
        href={hrefFor(page - 1)}
        aria-disabled={page <= 1}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors hover:border-primary hover:text-primary",
          page <= 1 && "pointer-events-none opacity-40"
        )}
      >
        <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
      </Link>
      {items.map((item, i) =>
        item === "…" ? (
          <span key={`e${i}`} className="px-2 text-muted-foreground">…</span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl border text-sm font-medium transition-colors",
              item === page
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:border-primary hover:text-primary"
            )}
          >
            {item}
          </Link>
        )
      )}
      <Link
        href={hrefFor(page + 1)}
        aria-disabled={page >= pages}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors hover:border-primary hover:text-primary",
          page >= pages && "pointer-events-none opacity-40"
        )}
      >
        <ChevronRight className="h-4 w-4 rtl:rotate-180" />
      </Link>
    </nav>
  );
}
