"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/utils";

const LETTERS = ["E", "L", "E", "V", "A"];

/**
 * Full-screen route transition.
 *
 * Renders an ink panel that wipes in, spells ELEVA, and wipes out whenever
 * the pathname changes. The very first render is skipped, so arriving at the
 * site goes straight to the hero rather than through a curtain.
 */
export default function RouteTransition() {
  const pathname = usePathname();
  const firstRender = useRef(true);
  const [key, setKey] = useState<string | null>(null);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (prefersReducedMotion()) return;

    setKey(pathname);
    const timer = window.setTimeout(() => setKey(null), 1400);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <AnimatePresence>
      {key && (
        <motion.div
          key={key}
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          className="pointer-events-none fixed inset-0 z-[150] flex items-center justify-center bg-ink-deep"
          aria-hidden="true"
        >
          <div className="flex">
            {LETTERS.map((letter, i) => (
              <span key={i} className="block overflow-hidden pb-[0.1em]">
                <motion.span
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "-110%" }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2 + i * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="block font-display leading-[0.85] tracking-[-0.03em] text-bone"
                  style={{ fontSize: "clamp(2.5rem, 8vw, 6rem)" }}
                >
                  {letter}
                </motion.span>
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
