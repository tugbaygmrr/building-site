"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";

type LenisApi = {
  lenis: Lenis | null;
  stop: () => void;
  start: () => void;
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
};

const SmoothScrollContext = createContext<LenisApi>({
  lenis: null,
  stop: () => {},
  start: () => {},
  scrollTo: () => {},
});

export const useSmoothScroll = () => useContext(SmoothScrollContext);

/**
 * Lenis ⇄ ScrollTrigger bridge.
 *
 * Two things have to be true for scrubbed animations to stay glued to the
 * content: ScrollTrigger must read scroll position *from Lenis*, and Lenis
 * must be ticked by GSAP's own rAF loop rather than its own. Running two
 * independent rAF loops is the usual cause of one-frame jitter in scrubbed
 * video, so we disable Lenis' internal loop entirely.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  // Stable identity: the methods read `lenisRef` at call time, so the
  // context value never needs to change after the instance is created.
  const apiRef = useRef<LenisApi | null>(null);
  if (apiRef.current === null) {
    apiRef.current = {
      get lenis() {
        return lenisRef.current;
      },
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
      scrollTo: (target, offset = 0) =>
        lenisRef.current?.scrollTo(target, { offset, duration: 1.4 }),
    };
  }

  useEffect(() => {
    // Reduced motion users get native scrolling — no interpolation at all.
    if (prefersReducedMotion()) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      infinite: false,
    });

    lenisRef.current = lenis;

    // 1. ScrollTrigger asks Lenis where we are.
    lenis.on("scroll", ScrollTrigger.update);

    // 2. GSAP's ticker drives Lenis (seconds → milliseconds).
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Fonts land after first paint and shift measurements; refresh once ready.
    let refreshTimer: number | undefined;
    const refresh = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    };
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", refresh);
      lenis.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <SmoothScrollContext.Provider value={apiRef.current}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
