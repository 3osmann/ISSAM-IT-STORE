"use client";

import { motion } from "framer-motion";
import { Mail, MapPin, Phone } from "lucide-react";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { SectionHeading } from "@/components/store/section-heading";
import { Reveal } from "@/components/motion/primitives";

export function NewsletterSection({ title, subtitle }: { title?: string; subtitle?: string }) {
  return (
    <section className="container-tight py-14">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-secondary to-accent p-8 text-white sm:p-12">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-black/10 blur-2xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">{title || "Join Our Newsletter"}</h2>
              <p className="mt-3 max-w-md text-sm text-white/80 sm:text-base">{subtitle || "Get exclusive offers, tech news and early access to flash deals."}</p>
              <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/80">
                <span className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@issamitstore.com</span>
                <span className="flex items-center gap-2"><Phone className="h-4 w-4" /> +212 600 000 000</span>
                <span className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Marrakech, Morocco</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-lg ring-1 ring-white/20">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
