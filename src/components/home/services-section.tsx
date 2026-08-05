"use client";

import { motion } from "framer-motion";
import { BadgeDollarSign, Headset, ShieldCheck, Truck } from "lucide-react";
import { Reveal } from "@/components/motion/primitives";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Truck,
  ShieldCheck,
  BadgeDollarSign,
  Headset,
};

export function ServicesSection({ services }: { services?: Array<{ icon?: string; title?: string; text?: string }> }) {
  const defaults = [
    { icon: "Truck", title: "Fast Delivery", text: "Same-day & express options" },
    { icon: "ShieldCheck", title: "Official Warranty", text: "2 years on all products" },
    { icon: "BadgeDollarSign", title: "Cash on Delivery", text: "Pay when it arrives" },
    { icon: "Headset", title: "24/7 Support", text: "We're always here to help" },
  ];
  const items = services && services.length > 0 ? services : defaults;

  return (
    <section className="container-tight py-14">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map((s, i) => {
          const Icon = iconMap[s.icon || ""] || Truck;
          return (
            <Reveal key={i} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -4 }}
                className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-soft"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">{s.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{s.text}</p>
                </div>
              </motion.div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
