"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { isTouchDevice, prefersReducedMotion } from "@/lib/utils";

/**
 * Desktop-only cursor.
 *
 * Hover targets opt in declaratively with `data-cursor="view"` — no context
 * plumbing, no per-component listeners. A single delegated `mouseover`
 * handler walks up from the event target to find the nearest opted-in
 * ancestor, so nested markup inside a card just works.
 *
 * Position is driven by gsap.quickTo on a rAF-batched tick, which keeps the
 * dot at native pointer latency while the ring trails behind it.
 */
export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isTouchDevice() || prefersReducedMotion()) return;
    setMounted(true);
    document.body.dataset.customCursor = "on";
    return () => {
      delete document.body.dataset.customCursor;
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const ringX = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3.out" });
    const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power2.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power2.out" });

    const visibleRef = { current: false };

    const onMove = (e: PointerEvent) => {
      ringX(e.clientX);
      ringY(e.clientY);
      dotX(e.clientX);
      dotY(e.clientY);
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const hit = target?.closest?.("[data-cursor]") as HTMLElement | null;
      if (hit) {
        const value = hit.dataset.cursor ?? "";
        setLabel(value.length ? value : null);
        setActive(true);
      } else {
        setLabel(null);
        setActive(
          Boolean(target?.closest?.("a, button, [role='button'], input, textarea"))
        );
      }
    };

    const onLeaveWindow = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseleave", onLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeaveWindow);
      gsap.killTweensOf([ring, dot]);
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block"
      style={{ opacity: visible ? 1 : 0, transition: "opacity .25s ease" }}
    >
      {/* Trailing ring — grows and fills when a labelled target is hovered */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        <div
          className="flex items-center justify-center rounded-full border border-ink/30 backdrop-blur-[2px] transition-[width,height,background-color,border-color] duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
          style={{
            width: label ? 96 : active ? 52 : 34,
            height: label ? 96 : active ? 52 : 34,
            backgroundColor: label
              ? "rgba(29,29,27,0.92)"
              : active
                ? "rgba(196,162,123,0.16)"
                : "transparent",
            borderColor: label ? "transparent" : undefined,
          }}
        >
          <span
            className="label-mono text-bone transition-opacity duration-300"
            style={{ opacity: label ? 1 : 0 }}
          >
            {label}
          </span>
        </div>
      </div>

      {/* Leading dot — hidden while a label is showing to avoid clutter */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        <div
          className="h-1.5 w-1.5 rounded-full bg-ink transition-opacity duration-300"
          style={{ opacity: label ? 0 : 1 }}
        />
      </div>
    </div>
  );
}
