"use client";

import { animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";

/**
 * Smoothly tweens between numeric values (used by the animated price).
 * Falls back to an instant render for reduced-motion users or when the
 * "price" animation feature is disabled.
 */
export function AnimatedCounter({
  value,
  format,
  duration,
}: {
  value: number;
  format?: (v: number) => string;
  duration?: number;
}) {
  const { settings, reduced, features } = useProductAnimation();
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  const current = useRef(value);

  useEffect(() => {
    const from = current.current;
    if (from === value) return;
    current.current = value;
    if (reduced || !features.price) {
      setDisplay(value);
      return;
    }
    const controls = animate(from, value, {
      duration: duration ?? settings.duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [value, settings.duration, reduced, features.price, duration]);

  // Sync display on first render with the initial value.
  useEffect(() => {
    prev.current = value;
    setDisplay(value);
    current.current = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{format ? format(display) : Math.round(display)}</>;
}
