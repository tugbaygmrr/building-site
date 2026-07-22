"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn, prefersReducedMotion } from "@/lib/utils";

type SplitMode = "lines" | "words" | "chars";

type SplitTextProps = {
  children: string;
  as?: ElementType;
  className?: string;
  /** Granularity of the mask reveal. `lines` is the editorial default. */
  mode?: SplitMode;
  /** Stagger between fragments, in seconds. */
  stagger?: number;
  delay?: number;
  duration?: number;
  /** Fire on scroll (default) or immediately on mount. */
  trigger?: "scroll" | "mount";
  start?: string;
  /** Words to tint with the sand accent, matched case-insensitively. */
  highlight?: string[];
  /** Rendered after the text inside the same element (e.g. a trailing rule). */
  suffix?: ReactNode;
};

/**
 * Mask-based text reveal. Every fragment sits inside an `overflow:hidden`
 * wrapper and travels up from below the mask, so nothing crosses the
 * baseline — the reveal reads as architectural rather than as a fade.
 *
 * The DOM is split in React (not by GSAP's SplitText plugin, which is
 * a paid Club plugin) so the markup stays server-renderable and the
 * original string remains available to screen readers via aria-label.
 */
export default function SplitText({
  children,
  as: Tag = "span",
  className,
  mode = "lines",
  stagger = 0.075,
  delay = 0,
  duration = 1.15,
  trigger = "scroll",
  start = "top 82%",
  highlight = [],
  suffix,
}: SplitTextProps) {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const targets = root.querySelectorAll<HTMLElement>("[data-split-inner]");
    if (!targets.length) return;

    // Reduced motion: show everything, skip the choreography entirely.
    if (prefersReducedMotion()) {
      gsap.set(targets, { yPercent: 0, opacity: 1, rotate: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const tween = gsap.fromTo(
        targets,
        { yPercent: 115, opacity: 0, rotate: 1.5 },
        {
          yPercent: 0,
          opacity: 1,
          rotate: 0,
          duration,
          delay,
          stagger,
          ease: "expo.out",
          paused: trigger === "scroll",
        }
      );

      if (trigger === "scroll") {
        ScrollTrigger.create({
          trigger: root,
          start,
          once: true,
          onEnter: () => tween.play(),
        });
      }
    }, root);

    return () => ctx.revert();
  }, [children, mode, stagger, delay, duration, trigger, start]);

  const fragments = splitBy(children, mode);
  const highlightSet = new Set(highlight.map((w) => normalize(w)));

  return (
    <Tag
      ref={rootRef}
      className={cn("block", className)}
      aria-label={children}
      data-anim
    >
      {fragments.map((fragment, i) => (
        <span
          key={`${fragment}-${i}`}
          aria-hidden="true"
          className={cn(
            "overflow-hidden",
            mode === "lines" ? "block" : "inline-block",
            // A touch of vertical padding keeps descenders from being
            // clipped by the mask on tight line-heights.
            "pb-[0.12em] -mb-[0.12em]"
          )}
        >
          <span
            data-split-inner
            className={cn(
              mode === "lines" ? "block" : "inline-block",
              // In word/char mode the fragment *is* the unit to tint; in
              // line mode the tinting happens per word inside the line.
              mode !== "lines" &&
                isHighlighted(fragment, highlightSet) &&
                "text-sand"
            )}
            style={{ opacity: 0 }}
          >
            {mode === "lines" ? tintWords(fragment, highlightSet) : fragment}
            {mode !== "lines" && i < fragments.length - 1 ? " " : null}
          </span>
        </span>
      ))}
      {suffix}
    </Tag>
  );
}

function splitBy(text: string, mode: SplitMode): string[] {
  if (mode === "lines") return text.split("\n").map((l) => l.trim());
  if (mode === "words") return text.split(/\s+/).filter(Boolean);
  return Array.from(text);
}

function normalize(word: string) {
  return word.toLocaleLowerCase("tr").replace(/[.,;:!?"'—–]/g, "");
}

function isHighlighted(fragment: string, set: Set<string>) {
  if (!set.size) return false;
  return set.has(normalize(fragment));
}

/**
 * Tints individual words inside a line without breaking the line into
 * separately animated units — the whole line still travels as one block,
 * which is what keeps the reveal feeling typeset rather than choppy.
 */
function tintWords(line: string, set: Set<string>) {
  if (!set.size) return line;
  return line.split(/(\s+)/).map((token, i) =>
    isHighlighted(token, set) ? (
      <span key={i} className="text-sand">
        {token}
      </span>
    ) : (
      token
    )
  );
}
