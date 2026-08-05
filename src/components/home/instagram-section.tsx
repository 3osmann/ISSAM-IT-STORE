"use client";

import { motion } from "framer-motion";
import { Camera, Instagram } from "lucide-react";
import Image from "next/image";
import { SectionHeading } from "@/components/store/section-heading";
import { staggerContainer, staggerItem } from "@/components/motion/primitives";

const fallbackImages = [
  "https://images.unsplash.com/photo-1496181133206-80ce9b88a853",
  "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9",
  "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
  "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf",
].map((u) => `${u}?q=80&w=400&auto=format&fit=crop`);

export function InstagramSection({ images, handle, title, subtitle }: { images?: string[]; handle?: string; title?: string; subtitle?: string }) {
  const imgs = (images && images.length > 0 ? images : fallbackImages).slice(0, 6);
  return (
    <section className="container-tight py-14">
      <SectionHeading title={title || "Follow Our Journey"} subtitle={subtitle || `@${handle || "issamitstore"} on Instagram`} />
      <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {imgs.map((img, i) => (
          <motion.a
            key={i}
            variants={staggerItem}
            whileHover={{ scale: 1.05 }}
            href={`https://instagram.com/${handle || "issamitstore"}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative aspect-square overflow-hidden rounded-xl bg-muted"
          >
            <Image src={img} alt="Instagram post" fill sizes="200px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/40 group-hover:opacity-100">
              <Instagram className="h-8 w-8 text-white" />
            </div>
          </motion.a>
        ))}
      </motion.div>
      <div className="mt-6 text-center text-xs text-muted-foreground">
        <Camera className="mr-1 inline h-3.5 w-3.5" /> Tag us in your setup photos for a chance to be featured!
      </div>
    </section>
  );
}
