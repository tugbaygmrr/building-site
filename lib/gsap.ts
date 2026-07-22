"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Single registration point for GSAP plugins.
 * Import `gsap` / `ScrollTrigger` from here rather than from the package
 * directly, so registration is guaranteed to have happened first.
 * `registerPlugin` is idempotent, so repeated module evaluation is safe.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);

  // Sensible global defaults so individual components stay terse.
  gsap.defaults({ ease: "power3.out", duration: 1 });

  ScrollTrigger.config({
    // Avoid the resize storm caused by mobile browser chrome hiding/showing.
    ignoreMobileResize: true,
  });
}

export { gsap, ScrollTrigger };

/**
 * Strips the inline "pre-animation" state (opacity/transform/filter/clip-path)
 * off the given elements.
 *
 * Reveal targets ship from the server already hidden so there is no flash
 * before GSAP hydrates. Any code path that decides *not* to animate —
 * reduced motion, most commonly — must therefore explicitly settle them, or
 * the content stays invisible forever.
 */
export function settleStatic(root: ParentNode | null, selector: string) {
  if (!root) return;
  const els = root.querySelectorAll<HTMLElement>(selector);
  if (!els.length) return;
  gsap.set(els, { clearProps: "opacity,transform,filter,clipPath" });
}

/** Named eases matching the CSS motion tokens in globals.css. */
export const EASE = {
  outExpo: "expo.out",
  inOutQuart: "power4.inOut",
  soft: "power3.out",
} as const;
