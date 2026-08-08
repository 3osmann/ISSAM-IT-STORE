import type { Variants, Transition } from "framer-motion";
import type { AnimationSettings } from "@/lib/animations/config";

/**
 * Variant factories driven by the resolved animation settings.
 * All factories honour the global `reduced` flag — transform/filter-heavy
 * effects degrade to a simple opacity fade for reduced-motion users.
 */

export type MotionOptions = { reduced?: boolean };

export function springTransition(config: AnimationSettings, options: MotionOptions = {}): Transition {
  if (options.reduced) return { duration: 0.2, ease: "easeOut" };
  return { type: "spring", stiffness: config.springStiffness, damping: config.springDamping, mass: 0.9 };
}

export function timingTransition(config: AnimationSettings, options: MotionOptions = {}): Transition {
  return { duration: options.reduced ? 0.15 : config.duration, ease: [0.22, 1, 0.36, 1] };
}

/** Staggered product-card entrance (opacity / y / scale / blur). */
export function entranceVariants(config: AnimationSettings, options: MotionOptions = {}): Variants {
  const dist = options.reduced ? 0 : 40 * config.intensity;
  return {
    hidden: { opacity: 0, y: dist, scale: 0.95, filter: options.reduced ? "none" : "blur(6px)" },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: { type: "spring", stiffness: config.springStiffness, damping: config.springDamping },
    },
  };
}

export function staggerContainerVariants(config: AnimationSettings, options: MotionOptions = {}): Variants {
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren: options.reduced ? 0 : config.staggerDelay, delayChildren: options.reduced ? 0 : config.delay },
    },
  };
}

export function staggerItemVariants(config: AnimationSettings, options: MotionOptions = {}): Variants {
  const dist = options.reduced ? 0 : 24 * config.intensity;
  return {
    hidden: { opacity: 0, y: dist },
    visible: { opacity: 1, y: 0, transition: timingTransition(config, options) },
  };
}

/** Product card hover lift + shadow handled via whileHover values. */
export function hoverLift(config: AnimationSettings, options: MotionOptions = {}) {
  if (options.reduced) return {};
  return { y: -8 * Math.min(config.intensity, 1.2), scale: 1.01, boxShadow: "0 20px 45px -15px hsl(var(--foreground) / 0.25)" };
}

export function hoverTap() {
  return { scale: 0.97 };
}

/** Scroll-reveal presets A–E. */
export function scrollRevealVariants(config: AnimationSettings, preset: "a" | "b" | "c" | "d" | "e" = "a", options: MotionOptions = {}): Variants {
  const reduced = options.reduced;
  const d = reduced ? 0 : config.duration;
  const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];
  const m = config.intensity;

  if (reduced) {
    return {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { duration: 0.15 } },
    };
  }

  switch (preset) {
    case "b": // fade + scale
      return {
        hidden: { opacity: 0, scale: 0.92 },
        visible: { opacity: 1, scale: 1, transition: { duration: d, ease } },
      };
    case "c": // slide from left
      return {
        hidden: { opacity: 0, x: -48 * m },
        visible: { opacity: 1, x: 0, transition: { duration: d, ease } },
      };
    case "d": // slide from right
      return {
        hidden: { opacity: 0, x: 48 * m },
        visible: { opacity: 1, x: 0, transition: { duration: d, ease } },
      };
    case "e": // 3D rotate
      return {
        hidden: { opacity: 0, rotateX: 12, rotateY: -12, scale: 0.95 },
        visible: {
          opacity: 1,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          transition: { duration: d, ease },
        },
      };
    case "a":
    default: // fade + slide up
      return {
        hidden: { opacity: 0, y: 40 * m },
        visible: { opacity: 1, y: 0, transition: { duration: d, ease } },
      };
  }
}

/** Floating product motion (keyframes, infinite). */
export function floatingKeyframes(config: AnimationSettings, options: MotionOptions = {}) {
  const amp = options.reduced ? 0 : Math.min(config.floatingIntensity, 16);
  return {
    y: [0, -amp, 0],
    rotate: [0, 1, 0],
    transition: { repeat: Infinity, duration: 5, ease: "easeInOut" as const },
  };
}

/** Continuous rotation for showcases (rotateY 0→360). */
export function rotationKeyframes(config: AnimationSettings, options: MotionOptions = {}) {
  return {
    rotateY: [0, 360],
    transition: { repeat: Infinity, duration: options.reduced ? 0 : config.rotationSpeed, ease: "linear" as const },
  };
}

/** Tilt range based on configured intensity (clamped to ±8°). */
export function tiltRange(config: AnimationSettings) {
  const max = Math.min(Math.max(config.tiltIntensity, 1), 8);
  return { x: max, y: max };
}
