"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: Array<{ url: string; alt: string | null }>; name: string }) {
  const items = images.length > 0 ? images : [{ url: "/placeholder.png", alt: name }];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  return (
    <div className="space-y-3">
      <motion.div
        className="group relative aspect-square overflow-hidden rounded-2xl border bg-muted cursor-zoom-in"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <Image
              src={items[active].url}
              alt={items[active].alt || name}
              fill
              priority
              sizes="(max-width:768px) 100vw, 50vw"
              className={cn("object-cover transition-transform duration-500", zoom && "scale-125")}
              style={{ transformOrigin: "center" }}
            />
          </motion.div>
        </AnimatePresence>
        <div className="pointer-events-none absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 opacity-0 shadow backdrop-blur transition-opacity group-hover:opacity-100">
          <ZoomIn className="h-5 w-5" />
        </div>

        {items.length > 1 && (
          <>
            <button
              onClick={() => setActive((a) => (a - 1 + items.length) % items.length)}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 opacity-0 shadow backdrop-blur transition-opacity hover:bg-background group-hover:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setActive((a) => (a + 1) % items.length)}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 opacity-0 shadow backdrop-blur transition-opacity hover:bg-background group-hover:opacity-100"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </motion.div>

      {items.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {items.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl border-2 transition-all",
                active === i ? "border-primary shadow-glow" : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              <Image src={img.url} alt={img.alt || name} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
