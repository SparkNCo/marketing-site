import { MotionGlobalConfig } from "framer-motion";

// SPA-764: when the visitor asks the OS for less motion, framer-motion jumps
// every animation straight to its end state. CSS animations are handled in
// global.css (prefers-reduced-motion block). Import this module for its side
// effect from any component that uses framer-motion.
if (typeof window !== "undefined" && window.matchMedia) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  const apply = () => {
    MotionGlobalConfig.skipAnimations = query.matches;
  };
  apply();
  query.addEventListener?.("change", apply);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}
