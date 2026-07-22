"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { galleryItems } from "@/data/projects";
import SectionLabel from "@/components/ui/SectionLabel";
import { prefersReducedMotion } from "@/lib/utils";

/**
 * Horizontal scroll gallery.
 *
 * Desktop: the track is pinned and translated along X for the length of its
 * own overflow, so the mapping between vertical scroll distance and
 * horizontal travel is exactly 1:1 regardless of how many items there are.
 * The travel distance is measured inside a matchMedia callback, which
 * ScrollTrigger re-runs on breakpoint changes and on refresh.
 *
 * Below `lg`, and under reduced motion, it collapses to a normal stacked
 * list — no pinning, no transform, no measurement.
 */
export default function HorizontalGallery() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const track = section.querySelector<HTMLElement>("[data-track]");
        const viewport = section.querySelector<HTMLElement>("[data-track-viewport]");
        const bar = section.querySelector<HTMLElement>("[data-progress-bar]");
        if (!track || !viewport) return;

        const distance = () => track.scrollWidth - viewport.clientWidth;

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            // The section scrolls for exactly as long as the track is wide.
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar) bar.style.transform = `scaleX(${self.progress})`;
            },
          },
        });

        // NOTE: each plate used to carry its own `containerAnimation`
        // parallax tween. Seven extra scrubbed ScrollTriggers on top of the
        // pinned track cost more than the depth they bought — the plates
        // already read as layered thanks to their rotation and size
        // variation, so the parallax was dropped rather than optimised.

        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      // Mobile: cards rise as they enter.
      mm.add("(max-width: 1023px)", () => {
        const plates = gsap.utils.toArray<HTMLElement>("[data-plate]");
        plates.forEach((plate) => {
          gsap.fromTo(
            plate,
            { y: 60, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.1,
              ease: "expo.out",
              scrollTrigger: { trigger: plate, start: "top 88%", once: true },
            }
          );
        });
      });
    }, section);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="gallery-heading"
      className="relative bg-bone lg:h-[100svh] lg:overflow-hidden"
    >
      <div className="flex h-full flex-col justify-center py-24 lg:py-0">
        <div className="container-eleva shrink-0 lg:pt-24">
          <SectionLabel index="04">Seçilmiş İşler</SectionLabel>
          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 id="gallery-heading" className="display-xl lowercase text-ink">
              seçilmiş
              <br />
              <span className="pl-[12vw] text-warm md:pl-[8vw]">işler</span>
            </h2>
            <p className="max-w-[30ch] pb-3 text-[0.95rem] leading-relaxed text-warm">
              2019–2026 arasında tamamlanan ve devam eden projelerden bir
              kesit. Detay fotoğrafları saha arşivimizden.
            </p>
          </div>
        </div>

        {/* ---- track ---- */}
        <div
          data-track-viewport
          className="mt-14 w-full lg:mt-16 lg:flex-1 lg:overflow-hidden"
        >
          <div
            data-track
            className="flex flex-col gap-14 px-5 md:px-10 lg:h-full lg:flex-row lg:items-center lg:gap-[4vw] lg:px-0 lg:pl-[4vw] lg:pr-[12vw] lg:will-change-transform"
          >
            {galleryItems.map((item, i) => (
              <figure
                key={item.id}
                data-plate
                data-cursor={i === 0 ? "Sürükle" : "İncele"}
                className={
                  item.orientation === "portrait"
                    ? "group w-full shrink-0 lg:w-[26vw]"
                    : "group w-full shrink-0 lg:w-[38vw]"
                }
                style={{ rotate: `${item.rotate}deg` }}
              >
                <div
                  className={`relative w-full overflow-hidden rounded-[var(--radius-md)] bg-stone md:rounded-[var(--radius-lg)] ${
                    item.orientation === "portrait"
                      ? "aspect-[3/4]"
                      : "aspect-[16/10]"
                  }`}
                >
                  <div
                                        className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]"
                  >
                    <Image
                      src={item.src}
                      alt={item.caption}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 92vw, 38vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="font-display text-[1.05rem] tracking-[-0.02em] text-ink">
                    {item.caption}
                  </span>
                  <span className="label-mono shrink-0 text-warm">{item.meta}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* ---- progress ---- */}
        <div className="container-eleva mt-12 hidden shrink-0 items-center gap-6 pb-14 lg:flex">
          <span className="label-mono text-warm">Sürükle / Kaydır</span>
          <div className="h-px flex-1 bg-ink/12">
            <div
              data-progress-bar
              className="h-full origin-left bg-sand"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <span className="label-mono text-warm">
            {String(galleryItems.length).padStart(2, "0")} kare
          </span>
        </div>
      </div>
    </section>
  );
}
