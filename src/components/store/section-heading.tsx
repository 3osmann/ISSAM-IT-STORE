"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useT } from "@/components/providers/locale-provider";
import { Reveal } from "@/components/motion/primitives";

export function SectionHeading({
  title,
  subtitle,
  link,
  align = "center",
}: {
  title: string;
  subtitle?: string;
  link?: { label: string; href: string };
  align?: "center" | "start";
}) {
  const t = useT();
  return (
    <Reveal className={align === "center" ? "text-center" : ""}>
      <div className={`flex items-end justify-between gap-4 ${align === "center" ? "flex-col sm:items-center" : ""}`}>
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">{subtitle}</p>}
        </div>
        {link && (
          <motion.div whileHover={{ x: 4 }}>
            <Link
              href={link.href}
              className="group flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-accent"
            >
              {link.label || t("common.viewAll")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        )}
      </div>
    </Reveal>
  );
}
