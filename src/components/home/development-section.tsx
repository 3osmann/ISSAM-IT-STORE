"use client";

import { motion } from "framer-motion";
import { ArrowRight, Code2, Globe, MonitorSmartphone, Smartphone } from "lucide-react";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { Reveal } from "@/components/motion/primitives";

export function DevelopmentSection() {
  const { t } = useLocale();
  const d = t;

  const items = [
    { icon: Globe, label: d("development.serviceWebTitle") },
    { icon: Smartphone, label: d("development.serviceMobileTitle") },
    { icon: MonitorSmartphone, label: d("development.serviceDesktopTitle") },
  ];

  return (
    <section className="container-tight py-14">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-8 text-white shadow-xl sm:p-12">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-[100px]" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-accent/30 blur-[100px]" />

          <div className="relative grid items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur">
                <Code2 className="h-3.5 w-3.5 text-primary" />
                {d("development.badge")}
              </span>
              <h2 className="mt-5 font-heading text-3xl font-black leading-tight tracking-tight sm:text-4xl">
                {d("development.homeTitle")}
              </h2>
              <p className="mt-4 max-w-lg text-sm text-white/80 sm:text-base">
                {d("development.homeSubtitle")}
              </p>
              <Link href="/services">
                <motion.span
                  whileHover={{ x: 4 }}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg"
                >
                  {d("development.cta")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </motion.span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {items.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-sm font-semibold">{item.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
