import * as React from "react";

const QUERY = "(max-width: 1023px)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/** True below the lg breakpoint, where the sidebar becomes a drawer (tablets and phones); false during server rendering. */
export function useIsMobile() {
  return React.useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
