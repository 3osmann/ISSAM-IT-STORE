"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

export function AnnouncementBar({ text, link }: { text: string; link?: string | null }) {
  const [visible, setVisible] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem("issam-announcement-dismissed") === "1");
    } catch {
      /* ignore */
    }
  }, []);

  if (!visible || dismissed) return null;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="relative z-50 bg-gradient-to-r from-primary via-secondary to-accent text-primary-foreground"
    >
      <div className="container-tight flex items-center justify-center gap-3 py-2.5 text-center text-xs font-medium sm:text-sm">
        {link ? (
          <Link href={link} className="hover:underline">
            {text}
          </Link>
        ) : (
          <span>{text}</span>
        )}
        <button
          aria-label="Dismiss announcement"
          onClick={() => {
            setVisible(false);
            try {
              localStorage.setItem("issam-announcement-dismissed", "1");
            } catch {
              /* ignore */
            }
          }}
          className="ml-2 rounded-full p-0.5 transition-colors hover:bg-white/20"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
