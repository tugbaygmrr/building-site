"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { processSteps } from "@/data/projects";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitText from "@/components/ui/SplitText";
import { cn, prefersReducedMotion } from "@/lib/utils";

/**
 * Pinned four-step process.
 *
 * One scrubbed ScrollTrigger owns the whole section: it fills the progress
 * rail continuously and reports the active index. The imagery crossfades
 * through a clip-path wipe driven by React state rather than by the
 * timeline, because the transition should complete at its own pace even if
 * the user scrolls past a boundary quickly.
 */
export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  // When set, every step renders expanded — there is no scroll choreography
  // to move between them, so collapsing three of four would hide content.
  const [staticMode, setStaticMode] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      setStaticMode(true);
      return;
    }

    const ctx = gsap.context(() => {
      const rail = section.querySelector<HTMLElement>("[data-rail-fill]");

      gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            if (rail) rail.style.transform = `scaleY(${self.progress})`;
            const index = Math.min(
              processSteps.length - 1,
              Math.floor(self.progress * processSteps.length)
            );
            setActive((prev) => (prev === index ? prev : index));
          },
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="relative bg-ink-deep text-bone"
      style={staticMode ? undefined : { height: `${processSteps.length * 90}vh` }}
    >
      <div
        className={
          staticMode
            ? "flex flex-col justify-center py-24"
            : "sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden"
        }
      >
        <div className="container-eleva">
          <div className="flex items-center justify-between">
            <SectionLabel index="06" tone="light">
              Süreç
            </SectionLabel>
            <span className="label-mono text-stone/50">
              {String(active + 1).padStart(2, "0")} /{" "}
              {String(processSteps.length).padStart(2, "0")}
            </span>
          </div>

          <h2
            id="process-heading"
            className="mt-8 display-lg lowercase text-bone md:mt-10"
          >
            <SplitText mode="words" highlight={["yaşama."]} stagger={0.05}>
              Vizyondan yaşama.
            </SplitText>
          </h2>

          <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-10">
            {/* ---- steps + rail ---- */}
            <div className="relative flex gap-6 lg:col-span-6">
              {/* Progress rail */}
              <div className="relative mt-2 w-px shrink-0 bg-bone/15">
                <div
                  data-rail-fill
                  className="absolute inset-x-0 top-0 h-full origin-top bg-sand"
                  style={{ transform: `scaleY(${staticMode ? 1 : 0})` }}
                />
              </div>

              <ol className="flex-1">
                {processSteps.map((step, i) => {
                  const isActive = staticMode || i === active;
                  return (
                    <li
                      key={step.id}
                      aria-current={isActive ? "step" : undefined}
                      className="border-b border-bone/10 py-4 last:border-b-0 md:py-5"
                    >
                      <div className="flex items-baseline gap-5">
                        <span
                          className={cn(
                            "label-mono transition-colors duration-700",
                            isActive ? "text-sand" : "text-warm/50"
                          )}
                        >
                          {step.number}
                        </span>
                        <h3
                          className={cn(
                            "font-display text-[1.6rem] leading-none tracking-[-0.03em] transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] md:text-[2.1rem]",
                            isActive
                              ? "translate-x-1 text-bone"
                              : "translate-x-0 text-bone/35"
                          )}
                        >
                          {step.title}
                        </h3>
                      </div>

                      {/* Body collapses instead of unmounting, so the grid
                          height animates rather than jumping. */}
                      <div
                        className="grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                        style={{
                          gridTemplateRows: isActive ? "1fr" : "0fr",
                          opacity: isActive ? 1 : 0,
                        }}
                      >
                        <div className="overflow-hidden">
                          <p className="pl-[3.25rem] pt-3 max-w-[46ch] text-[0.92rem] leading-relaxed text-stone/75">
                            <span className="text-sand">{step.subtitle}.</span>{" "}
                            {step.body}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* ---- imagery ---- */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-lg)] bg-ink-soft lg:col-span-5 lg:col-start-8 lg:aspect-[4/5] lg:rounded-[var(--radius-xl)]">
              {processSteps.map((step, i) => (
                <div
                  key={step.id}
                  aria-hidden={i !== active}
                  className="absolute inset-0 transition-[clip-path,transform] duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)]"
                  style={{
                    clipPath:
                      i <= active ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                    transform: i < active ? "scale(1.08)" : "scale(1)",
                    zIndex: i,
                  }}
                >
                  <Image
                    src={step.image}
                    alt={`${step.title} — ${step.subtitle}`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 92vw, 40vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
                  />
                </div>
              ))}

              <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between p-5 md:p-7">
                <span className="font-display text-[3.5rem] leading-none text-bone/90 md:text-[5rem]">
                  {processSteps[active].number}
                </span>
                <span className="label-mono text-stone/70">
                  {processSteps[active].subtitle}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
