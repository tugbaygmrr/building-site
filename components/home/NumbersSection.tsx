"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, settleStatic } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import { prefersReducedMotion } from "@/lib/utils";

type Stat = {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Decimals to keep while counting; keeps "240K" from flickering. */
  label: string;
  note: string;
};

const STATS: Stat[] = [
  {
    value: 15,
    suffix: "+",
    label: "Yıl",
    note: "2011'den bu yana kesintisiz üretim.",
  },
  {
    value: 120,
    label: "Konut",
    note: "Teslim edilmiş ve anahtarı sahibinde.",
  },
  {
    value: 8,
    label: "İmza Proje",
    note: "İmza niteliğinde, ölçek bağımsız.",
  },
  {
    value: 240,
    suffix: "K m²",
    label: "İnşa Alanı",
    note: "Konut, ortak alan ve peyzaj dahil.",
  },
];

export default function NumbersSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();
      const rows = gsap.utils.toArray<HTMLElement>("[data-stat-row]");

      rows.forEach((row, i) => {
        const digits = row.querySelector<HTMLElement>("[data-digits]");
        const target = Number(digits?.dataset.value ?? 0);
        const suffix = digits?.dataset.suffix ?? "";

        if (reduced) {
          if (digits) digits.textContent = `${target}${suffix}`;
          settleStatic(row, "[data-stat-text], [data-stat-rule]");
          return;
        }

        const tl = gsap.timeline({
          scrollTrigger: { trigger: row, start: "top 85%", once: true },
        });

        // Rule draws first, then the number counts against it.
        tl.fromTo(
          row.querySelector("[data-stat-rule]"),
          { scaleX: 0, opacity: 1 },
          { scaleX: 1, duration: 1.1, ease: "power4.inOut", transformOrigin: "left center" }
        )
          .fromTo(
            row.querySelectorAll("[data-stat-text]"),
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.07, ease: "expo.out" },
            0.1
          );

        if (digits) {
          const obj = { value: 0 };
          tl.to(
            obj,
            {
              value: target,
              duration: 2 + i * 0.15,
              ease: "power3.out",
              onUpdate: () => {
                digits.textContent = `${Math.round(obj.value)}${suffix}`;
              },
            },
            0.15
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="numbers-heading"
      className="relative overflow-hidden bg-bone section-y"
    >
      {/* Blueprint hairlines — technical, not decorative noise */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-ink blueprint-grid opacity-70"
        style={{
          maskImage: "linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)",
        }}
      />
      {/* Two long section-line marks, like a drawing sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[18%] hidden w-px bg-ink/8 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-[24%] hidden w-px bg-ink/8 lg:block"
      />

      <div className="container-eleva relative">
        <SectionLabel index="05">Rakamlarla</SectionLabel>

        <h2 id="numbers-heading" className="sr-only">
          ELEVA rakamlarla
        </h2>

        <dl className="mt-14 md:mt-20">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              data-stat-row
              className="relative grid grid-cols-1 items-baseline gap-4 py-8 md:grid-cols-12 md:gap-8 md:py-10"
            >
              <span
                data-stat-rule
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px origin-left bg-ink/15"
                style={{ opacity: 0 }}
              />

              <dd className="md:col-span-6 lg:col-span-5">
                {/* The font-size lives on the mask, not just the text, for two
                    reasons: `em` padding here has to resolve against the
                    display size (on the default 16px it was worth ~1px, which
                    did nothing), and `leading-[0.85]` makes the line box 16px
                    shorter than the glyphs — enough to shave the top off the
                    `²` in "240K m²". Padding opens the clip area; the matching
                    negative margins keep the element exactly where it was. */}
                <span className="block overflow-hidden text-[clamp(3.5rem,11vw,9rem)] pt-[0.12em] -mt-[0.12em] pb-[0.12em] -mb-[0.12em]">
                  <span
                    data-stat-text
                    data-digits
                    data-value={stat.value}
                    data-suffix={stat.suffix ?? ""}
                    className="block font-display leading-[0.85] tracking-[-0.05em] text-ink tabular-nums"
                    style={{ opacity: 0 }}
                  >
                    0{stat.suffix ?? ""}
                  </span>
                </span>
              </dd>

              <dt className="md:col-span-3 lg:col-span-3">
                <span className="block overflow-hidden">
                  <span
                    data-stat-text
                    className="block label-mono text-sand"
                    style={{ opacity: 0 }}
                  >
                    {stat.label}
                  </span>
                </span>
              </dt>

              <dd className="md:col-span-3 lg:col-span-4">
                <span className="block overflow-hidden">
                  <span
                    data-stat-text
                    className="block max-w-[34ch] text-[0.92rem] leading-relaxed text-warm"
                    style={{ opacity: 0 }}
                  >
                    {stat.note}
                  </span>
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
