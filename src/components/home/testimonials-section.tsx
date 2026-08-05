"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import Image from "next/image";
import { Rating } from "@/components/store/rating";
import { Reveal, staggerContainer, staggerItem } from "@/components/motion/primitives";
import { SectionHeading } from "@/components/store/section-heading";

type Testimonial = { name: string; role: string | null; content: string; rating: number; image: string | null };

export function TestimonialsSection({ testimonials, title, subtitle }: { testimonials: Testimonial[]; title?: string; subtitle?: string }) {
  if (testimonials.length === 0) return null;
  return (
    <section className="bg-muted/40 py-14">
      <div className="container-tight">
        <SectionHeading title={title || "What Our Customers Say"} subtitle={subtitle} />
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, i) => (
            <motion.figure
              key={i}
              variants={staggerItem}
              whileHover={{ y: -6 }}
              className="flex flex-col rounded-2xl border bg-card p-6 shadow-soft"
            >
              <Quote className="h-8 w-8 text-primary/30" />
              <blockquote className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">“{t.content}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <div className="h-11 w-11 overflow-hidden rounded-full bg-gradient-to-br from-primary to-accent">
                  {t.image ? (
                    <Image src={t.image} alt={t.name} width={44} height={44} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white">
                      {t.name[0]}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                  <Rating value={t.rating} showCount={false} size={11} />
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
