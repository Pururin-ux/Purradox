import { useSyncExternalStore } from "react";

// Смена системной настройки действует и во время уже запущенного опыта.
const motionPreference = () => typeof window === "undefined" ? null : window.matchMedia?.("(prefers-reduced-motion: reduce)");
const prefersReducedMotion = () => motionPreference()?.matches ?? false;
function subscribeToReducedMotion(update) {
  const preference = motionPreference();
  preference?.addEventListener?.("change", update);
  return () => preference?.removeEventListener?.("change", update);
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeToReducedMotion, prefersReducedMotion, () => true);
}
