"use client";

import { useSyncExternalStore } from "react";

const SMALL_SCREEN_QUERY = "(max-width: 639px)";

function subscribe(callback: () => void): () => void {
  const mql = window.matchMedia(SMALL_SCREEN_QUERY);
  mql.addEventListener("change", callback);
  return () => {
    mql.removeEventListener("change", callback);
  };
}

function getSnapshot(): boolean {
  return window.matchMedia(SMALL_SCREEN_QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

/** Returns true when viewport width is below the Tailwind `sm` breakpoint (< 640px). */
export function useIsSmallScreen(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
