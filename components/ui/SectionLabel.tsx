"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn, prefersReducedMotion } from "@/lib/utils";

type SectionLabelProps = {
  index?: string;
  children: string;
  className?: string;
  tone?: "dark" | "light";
};

/**
 * The small monospaced marker that opens each section —
 * `(01) — selected works`. Draws its own hairline rule, which scales in
 * from the left when the section enters the viewport.
 */
export default function SectionLabel({
  index,
  children,
  className,
  tone = "dark",
}: SectionLabelProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const rule = el.querySelector("[data-rule]");
      const text = el.querySelectorAll("[data-label-text]");

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "expo.out" },
      });
      tl.fromTo(
        text,
        { yPercent: 130, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.06 }
      ).fromTo(
        rule,
        { scaleX: 0 },
        { scaleX: 1, duration: 1.1, transformOrigin: "left center" },
        0.15
      );

      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => tl.play(),
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      data-anim
      className={cn(
        "flex items-center gap-4 label-mono",
        tone === "dark" ? "text-warm" : "text-stone/70",
        className
      )}
    >
      {index && (
        <span className="overflow-hidden inline-block">
          <span data-label-text className="inline-block">
            ({index})
          </span>
        </span>
      )}
      <span
        data-rule
        aria-hidden="true"
        className={cn(
          "h-px w-10 shrink-0 origin-left",
          tone === "dark" ? "bg-warm/50" : "bg-stone/35"
        )}
      />
      <span className="overflow-hidden inline-block">
        <span data-label-text className="inline-block">
          {children}
        </span>
      </span>
    </div>
  );
}
