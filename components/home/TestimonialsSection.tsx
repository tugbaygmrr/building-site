"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, settleStatic } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitText from "@/components/ui/SplitText";
import { testimonials } from "@/data/projects";
import { pad, prefersReducedMotion } from "@/lib/utils";

/**
 * Resident quotes.
 *
 * Deliberately not a carousel and not pinned: quotes are read, not browsed,
 * and the two pinned sections either side of this one already own the page's
 * scroll budget. Each entry simply rises into place behind a hairline rule,
 * which keeps the whole section to a handful of one-shot tweens.
 */
export default function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      settleStatic(section, "[data-quote], [data-quote-rule]");
      return;
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-quote]").forEach((item) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: item, start: "top 85%", once: true },
        });

        tl.fromTo(
          item.querySelector("[data-quote-rule]"),
          { scaleX: 0, opacity: 1 },
          {
            scaleX: 1,
            duration: 1.1,
            ease: "power4.inOut",
            transformOrigin: "left center",
          }
        ).fromTo(
          item,
          { y: 34, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.1, ease: "expo.out" },
          0.1
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="testimonials-heading"
      className="relative section-y bg-ink-deep text-bone"
    >
      <div className="container-eleva">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Sticky editorial column, mirroring the Philosophy split */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <SectionLabel index="06" tone="light">
                Referanslar
              </SectionLabel>

              <h2
                id="testimonials-heading"
                className="mt-10 display-xl lowercase text-bone"
              >
                <SplitText mode="lines" highlight={["sözü"]}>
                  {"sakinlerin\nsözü"}
                </SplitText>
              </h2>

              <p className="mt-10 max-w-[34ch] text-[0.95rem] leading-relaxed text-stone/70">
                Teslim ettiğimiz her projede, anahtarı aldıktan sonra da
                görüşmeye devam ettiğimiz sakinler var. Aşağıdakiler onların
                kendi cümleleri.
              </p>
            </div>
          </div>

          {/* Quote list */}
          <div className="lg:col-span-7 lg:col-start-6">
            <ul className="flex flex-col">
              {testimonials.map((item, i) => (
                <li
                  key={item.id}
                  data-quote
                  style={{ opacity: 0 }}
                  className="relative pb-12 pt-12 first:pt-0 md:pb-16 md:pt-16"
                >
                  {i > 0 && (
                    <span
                      data-quote-rule
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px origin-left bg-bone/15"
                    />
                  )}

                  <figure>
                    <blockquote>
                      <p className="font-display text-[1.35rem] leading-[1.35] tracking-[-0.02em] text-bone md:text-[1.75rem]">
                        <span aria-hidden="true" className="text-sand">
                          “
                        </span>
                        {item.quote}
                        <span aria-hidden="true" className="text-sand">
                          ”
                        </span>
                      </p>
                    </blockquote>

                    <figcaption className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 label-mono">
                      <span className="text-sand">{pad(i + 1)}</span>
                      <span
                        aria-hidden="true"
                        className="h-px w-8 bg-stone/30"
                      />
                      <span className="text-bone/85">{item.name}</span>
                      <span className="text-stone/55">
                        {item.project} · {item.year}
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
