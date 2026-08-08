/**
 * Premium product animation system configuration.
 * The full settings object is persisted in Neon via the `Setting` table
 * (`key: "animations"`) and merged here with defaults + presets.
 *
 * Presets populate the form in the admin panel; any value edited there is
 * stored explicitly and wins over the preset defaults.
 */

export type AnimationPresetId = "minimal" | "modern" | "premium" | "3d" | "dynamic" | "performance";

export type AnimationFeatureKey =
  | "entrance" // product card entrance (stagger, fade/slide/scale/blur)
  | "hover" // card lift + image zoom + shadow/border on hover
  | "tilt" // 3D tilt on pointer move
  | "floating" // featured products float in place
  | "rotation" // continuous 3D rotation (hero / showcase only)
  | "addToCart" // fly-to-cart micro interaction
  | "wishlist" // heart burst micro interaction
  | "pageTransitions" // route transitions
  | "scrollReveal" // scroll-into-view reveals
  | "category" // category card hover/entrance
  | "skeleton" // shimmer skeleton loaders
  | "quickView" // quick view modal
  | "price" // animated price counter + discount badge
  | "gallery" // product image gallery transitions
  | "carousel" // hero / featured product carousels
  | "search" // live search results stagger
  | "filter" // grid layout reflow on filter change
  | "lowStock" // low-stock pulse indicator
  | "flashSale" // flash sale badge pulse + glow;

export type AnimationSettings = {
  preset: AnimationPresetId;
  enabled: Record<AnimationFeatureKey, boolean>;
  /** Respect the user's OS `prefers-reduced-motion` (forces fade-only). */
  reducedMotion: boolean;
  /** Base duration of one-way transitions (seconds). */
  duration: number;
  /** Base delay before entrance begins (seconds). */
  delay: number;
  /** Global intensity multiplier 0–2 (scales distances). */
  intensity: number;
  /** Spring stiffness for interactive effects. */
  springStiffness: number;
  /** Spring damping for interactive effects. */
  springDamping: number;
  /** Image zoom on hover (1 = none). */
  hoverScale: number;
  /** Max tilt in degrees (±). */
  tiltIntensity: number;
  /** Vertical float distance in px. */
  floatingIntensity: number;
  /** Seconds for a full 360° rotation. */
  rotationSpeed: number;
  /** Stagger delay between siblings. */
  staggerDelay: number;
};

export type AnimationSettingsInput = Partial<Omit<AnimationSettings, "enabled">> & {
  preset?: AnimationPresetId;
  enabled?: Partial<Record<AnimationFeatureKey, boolean>>;
};

export const ANIMATION_PRESETS: Record<AnimationPresetId, { label: string; description: string; config: AnimationSettingsInput }> = {
  minimal: {
    label: "Minimal",
    description: "Subtle and fast — content first, almost no motion.",
    config: {
      duration: 0.35,
      delay: 0,
      intensity: 0.4,
      springStiffness: 220,
      springDamping: 32,
      hoverScale: 1.02,
      tiltIntensity: 2,
      floatingIntensity: 4,
      rotationSpeed: 15,
      staggerDelay: 0.04,
      reducedMotion: true,
      enabled: {
        entrance: true,
        hover: true,
        tilt: false,
        floating: false,
        rotation: false,
        addToCart: true,
        wishlist: true,
        pageTransitions: false,
        scrollReveal: true,
        category: true,
        skeleton: true,
        quickView: true,
        price: true,
        gallery: true,
        carousel: false,
        search: false,
        filter: true,
        lowStock: true,
        flashSale: true,
      },
    },
  },
  modern: {
    label: "Modern",
    description: "Clean, confident motion tuned for a contemporary store.",
    config: {
      duration: 0.5,
      delay: 0.02,
      intensity: 1,
      springStiffness: 240,
      springDamping: 26,
      hoverScale: 1.05,
      tiltIntensity: 4,
      floatingIntensity: 8,
      rotationSpeed: 14,
      staggerDelay: 0.06,
      reducedMotion: true,
      enabled: {
        entrance: true,
        hover: true,
        tilt: false,
        floating: true,
        rotation: true,
        addToCart: true,
        wishlist: true,
        pageTransitions: true,
        scrollReveal: true,
        category: true,
        skeleton: true,
        quickView: true,
        price: true,
        gallery: true,
        carousel: true,
        search: true,
        filter: true,
        lowStock: true,
        flashSale: true,
      },
    },
  },
  premium: {
    label: "Premium",
    description: "The ISSAM IT STORE signature — smooth springs, subtle 3D, refined hierarchy.",
    config: {
      duration: 0.6,
      delay: 0.05,
      intensity: 1,
      springStiffness: 260,
      springDamping: 24,
      hoverScale: 1.06,
      tiltIntensity: 5,
      floatingIntensity: 8,
      rotationSpeed: 12,
      staggerDelay: 0.07,
      reducedMotion: true,
      enabled: {
        entrance: true,
        hover: true,
        tilt: true,
        floating: true,
        rotation: true,
        addToCart: true,
        wishlist: true,
        pageTransitions: true,
        scrollReveal: true,
        category: true,
        skeleton: true,
        quickView: true,
        price: true,
        gallery: true,
        carousel: true,
        search: true,
        filter: true,
        lowStock: true,
        flashSale: true,
      },
    },
  },
  "3d": {
    label: "3D",
    description: "Tilt, float and rotation showcase — for a tech-forward feel.",
    config: {
      duration: 0.55,
      delay: 0.03,
      intensity: 1.2,
      springStiffness: 300,
      springDamping: 20,
      hoverScale: 1.07,
      tiltIntensity: 6,
      floatingIntensity: 10,
      rotationSpeed: 10,
      staggerDelay: 0.06,
      reducedMotion: true,
      enabled: {
        entrance: true,
        hover: true,
        tilt: true,
        floating: true,
        rotation: true,
        addToCart: true,
        wishlist: true,
        pageTransitions: true,
        scrollReveal: true,
        category: true,
        skeleton: true,
        quickView: true,
        price: true,
        gallery: true,
        carousel: true,
        search: true,
        filter: true,
        lowStock: true,
        flashSale: true,
      },
    },
  },
  dynamic: {
    label: "Dynamic",
    description: "Bouncy springs and stronger stagger — energetic but controlled.",
    config: {
      duration: 0.55,
      delay: 0.04,
      intensity: 1.3,
      springStiffness: 340,
      springDamping: 18,
      hoverScale: 1.08,
      tiltIntensity: 5,
      floatingIntensity: 12,
      rotationSpeed: 11,
      staggerDelay: 0.09,
      reducedMotion: true,
      enabled: {
        entrance: true,
        hover: true,
        tilt: true,
        floating: true,
        rotation: true,
        addToCart: true,
        wishlist: true,
        pageTransitions: true,
        scrollReveal: true,
        category: true,
        skeleton: true,
        quickView: true,
        price: true,
        gallery: true,
        carousel: true,
        search: true,
        filter: true,
        lowStock: true,
        flashSale: true,
      },
    },
  },
  performance: {
    label: "Performance",
    description: "Maximum speed, GPU-friendly transforms only, no decorative motion.",
    config: {
      duration: 0.3,
      delay: 0,
      intensity: 0.6,
      springStiffness: 180,
      springDamping: 30,
      hoverScale: 1.03,
      tiltIntensity: 2,
      floatingIntensity: 0,
      rotationSpeed: 15,
      staggerDelay: 0.03,
      reducedMotion: true,
      enabled: {
        entrance: true,
        hover: true,
        tilt: false,
        floating: false,
        rotation: false,
        addToCart: true,
        wishlist: true,
        pageTransitions: true,
        scrollReveal: true,
        category: true,
        skeleton: true,
        quickView: true,
        price: false,
        gallery: false,
        carousel: false,
        search: false,
        filter: true,
        lowStock: false,
        flashSale: false,
      },
    },
  },
};

export const ALL_FEATURE_KEYS: AnimationFeatureKey[] = [
  "entrance",
  "hover",
  "tilt",
  "floating",
  "rotation",
  "addToCart",
  "wishlist",
  "pageTransitions",
  "scrollReveal",
  "category",
  "skeleton",
  "quickView",
  "price",
  "gallery",
  "carousel",
  "search",
  "filter",
  "lowStock",
  "flashSale",
];

export const DEFAULT_ANIMATION_SETTINGS: AnimationSettings = {
  preset: "premium",
  reducedMotion: true,
  enabled: Object.fromEntries(ALL_FEATURE_KEYS.map((k) => [k, true])) as Record<AnimationFeatureKey, boolean>,
  duration: 0.6,
  delay: 0.05,
  intensity: 1,
  springStiffness: 260,
  springDamping: 24,
  hoverScale: 1.06,
  tiltIntensity: 5,
  floatingIntensity: 8,
  rotationSpeed: 12,
  staggerDelay: 0.07,
};

/**
 * Merge a stored settings object (from the DB / admin form) with a base of
 * defaults and its preset, producing a complete, valid `AnimationSettings`.
 * `base` lets callers override the built-in defaults (e.g. the hardcoded
 * premium defaults used by the provider).
 */
export function mergeAnimationSettings(raw?: unknown, base?: Partial<AnimationSettings>): AnimationSettings {
  const input = (raw ?? {}) as AnimationSettingsInput;
  const presetId: AnimationPresetId = ["minimal", "modern", "premium", "3d", "dynamic", "performance"].includes(input.preset as string)
    ? (input.preset as AnimationPresetId)
    : "premium";
  const preset = ANIMATION_PRESETS[presetId].config;

  const fallback: AnimationSettings = { ...DEFAULT_ANIMATION_SETTINGS, ...base, enabled: { ...DEFAULT_ANIMATION_SETTINGS.enabled, ...base?.enabled } };

  const enabled: Record<AnimationFeatureKey, boolean> = { ...fallback.enabled };
  if (preset.enabled) for (const k of ALL_FEATURE_KEYS) if (preset.enabled[k] !== undefined) enabled[k] = preset.enabled[k];
  if (input.enabled) for (const k of ALL_FEATURE_KEYS) if (input.enabled[k] !== undefined) enabled[k] = input.enabled[k];

  const numeric = (value: unknown, f: number): number => {
    const n = typeof value === "number" && Number.isFinite(value) ? value : Number(value);
    return Number.isFinite(n) ? n : f;
  };

  return {
    preset: presetId,
    reducedMotion: input.reducedMotion ?? preset.reducedMotion ?? fallback.reducedMotion,
    enabled,
    duration: numeric(input.duration ?? preset.duration, fallback.duration),
    delay: numeric(input.delay ?? preset.delay, fallback.delay),
    intensity: numeric(input.intensity ?? preset.intensity, fallback.intensity),
    springStiffness: numeric(input.springStiffness ?? preset.springStiffness, fallback.springStiffness),
    springDamping: numeric(input.springDamping ?? preset.springDamping, fallback.springDamping),
    hoverScale: numeric(input.hoverScale ?? preset.hoverScale, fallback.hoverScale),
    tiltIntensity: numeric(input.tiltIntensity ?? preset.tiltIntensity, fallback.tiltIntensity),
    floatingIntensity: numeric(input.floatingIntensity ?? preset.floatingIntensity, fallback.floatingIntensity),
    rotationSpeed: numeric(input.rotationSpeed ?? preset.rotationSpeed, fallback.rotationSpeed),
    staggerDelay: numeric(input.staggerDelay ?? preset.staggerDelay, fallback.staggerDelay),
  };
}
