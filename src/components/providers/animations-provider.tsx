"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { mergeAnimationSettings, type AnimationSettings } from "@/lib/animations/config";

const AnimationsContext = createContext<{ settings: AnimationSettings }>({ settings: mergeAnimationSettings() });

/**
 * Provides the resolved animation configuration to every client component.
 * The initial settings are computed server-side in the root layout from the
 * `animations` setting key, so admins changes appear after a router.refresh().
 */
export function AnimationsProvider({
  initialSettings,
  defaults,
  children,
}: {
  initialSettings?: unknown;
  defaults?: Partial<AnimationSettings>;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ settings: mergeAnimationSettings(initialSettings, defaults) }),
    [initialSettings, defaults]
  );
  return <AnimationsContext.Provider value={value}>{children}</AnimationsContext.Provider>;
}

export function useAnimations(): { settings: AnimationSettings } {
  return useContext(AnimationsContext);
}
