"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false during SSR and the hydration render, true afterwards. Use it to show
 * a shimmer skeleton while client-only data (e.g. the localStorage bag) is
 * still unknown, without causing hydration mismatches.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
