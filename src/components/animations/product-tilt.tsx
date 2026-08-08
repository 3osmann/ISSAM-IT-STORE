"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";

/**
 * Subtle interactive 3D tilt (±5° max by default, clamped to ±8°).
 * RotateX follows the mouse Y, rotateY follows the mouse X with spring
 * physics, then settles smoothly when the pointer leaves.
 *
 * Disabled automatically on touch devices, low-end hardware and for
 * reduced-motion users — the card renders flat instead.
 */
export function ProductTilt({
  children,
  className,
  max = 5,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const { settings, features } = useProductAnimation();
  const ref = useRef<HTMLDivElement>(null);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: settings.springStiffness, damping: settings.springDamping });
  const rotateY = useSpring(ry, { stiffness: settings.springStiffness, damping: settings.springDamping });
  const range = Math.min(Math.max(max, 1), 8);

  if (!features.tilt) return <div className={className}>{children}</div>;

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * range * 2);
    rx.set(-py * range * 2);
  }

  function onLeave() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
