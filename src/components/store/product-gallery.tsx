"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: Array<{ url: string; alt: string | null }>; name: string }) {
  const items = images.length > 0 ? images : [{ url: "/placeholder.png", alt: name }];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [direction, setDirection] = useState(0);
  const { settings, features } = useProductAnimation();

  function go(next: number) {
    setDirection(next > active || (active === items.length - 1 && next === 0) ? 1 : -1);
    setActive(next);
  }

  return (
    <div className="space-y-3">
      <motion.div
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-2xl border bg-muted"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        animate={features.floating ? { y: [0, -6, 0] } : undefined}
        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={active}
            custom={direction}
            initial={
              features.gallery
                ? { opacity: 0, x: direction * (settings.duration * 60), scale: 0.98 }
                : { opacity: 0 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              features.gallery
                ? { opacity: 0, x: direction * (-settings.duration * 60), scale: 0.98 }
                : { opacity: 0 }
            }
            transition={
              features.gallery
                ? { type: "spring", stiffness: settings.springStiffness, damping: settings.springDamping }
                : { duration: 0.2 }
            }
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
              onClick={() => go((active - 1 + items.length) % items.length)}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/80 opacity-0 shadow backdrop-blur transition-opacity hover:bg-background group-hover:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => go((active + 1) % items.length)}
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
            <motion.button
              key={i}
              whileHover={{ scale: features.gallery ? 1.05 : 1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => go(i)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl border-2 transition-all",
                active === i ? "border-primary shadow-glow" : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              <Image src={img.url} alt={img.alt || name} fill sizes="80px" className="object-cover" />
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
