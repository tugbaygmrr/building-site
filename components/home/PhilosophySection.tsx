"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, settleStatic } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitText from "@/components/ui/SplitText";
import { isTouchDevice, prefersReducedMotion } from "@/lib/utils";

type Card = {
  title: string;
  body: string;
  /** Position within the photo, and how strongly it reacts to scroll/pointer. */
  pos: string;
  depth: number;
};

const CARDS: Card[] = [
  {
    title: "İnsan odaklı tasarım",
    body: "Ölçek insandan başlar. Kapı kolundan avlu genişliğine kadar.",
    pos: "left-[4%] top-[12%] md:left-[-9%] md:top-[14%]",
    depth: 1,
  },
  {
    title: "Zamansız mimari",
    body: "Moda olan detay değil, otuz yıl sonra da doğru duran oran.",
    pos: "right-[4%] top-[36%] md:right-[-7%] md:top-[32%]",
    depth: 0.55,
  },
  {
    title: "Sorumlu malzeme",
    body: "Yerel taş, düşük karbonlu beton, izlenebilir ahşap.",
    pos: "left-[6%] bottom-[24%] md:left-[-6%] md:bottom-[26%]",
    depth: 0.8,
  },
  {
    title: "Bütünleşik yaşam",
    body: "Konut, peyzaj ve kamusal zemin aynı projede çözülür.",
    pos: "right-[6%] bottom-[8%] md:right-[-4%] md:bottom-[10%]",
    depth: 0.35,
  },
];

export default function PhilosophySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      settleStatic(section, "[data-glass-card]");
      return;
    }

    const ctx = gsap.context(() => {

      /* Photo unmasks from the bottom while its content un-zooms. */
      gsap.fromTo(
        "[data-philosophy-media]",
        { clipPath: "inset(0% 0% 100% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.6,
          ease: "power4.inOut",
          scrollTrigger: { trigger: "[data-philosophy-media]", start: "top 82%", once: true },
        }
      );
      gsap.fromTo(
        "[data-philosophy-img]",
        { scale: 1.3 },
        {
          scale: 1,
          duration: 2,
          ease: "power4.out",
          scrollTrigger: { trigger: "[data-philosophy-media]", start: "top 82%", once: true },
        }
      );

      /* Cards fade up on entry, then float at different speeds so the
         group reads as several planes rather than one flat overlay. */
      const cards = gsap.utils.toArray<HTMLElement>("[data-glass-card]");

      cards.forEach((card, i) => {
        const depth = Number(card.dataset.depth ?? 1);

        gsap.fromTo(
          card,
          { y: 40, opacity: 0, filter: "blur(8px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.2,
            delay: 0.35 + i * 0.12,
            ease: "expo.out",
            scrollTrigger: { trigger: "[data-philosophy-media]", start: "top 78%", once: true },
          }
        );

        gsap.to(card, {
          yPercent: -22 * depth,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      });

      /* Pointer tilt — desktop only, deliberately shallow. */
      if (!isTouchDevice()) {
        const setters = cards.map((card) => ({
          depth: Number(card.dataset.depth ?? 1),
          x: gsap.quickTo(card, "x", { duration: 1.4, ease: "power3.out" }),
          y: gsap.quickTo(card, "y", { duration: 1.4, ease: "power3.out" }),
        }));

        const media = section.querySelector<HTMLElement>("[data-philosophy-media]");

        const onMove = (e: PointerEvent) => {
          if (!media) return;
          const rect = media.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > window.innerHeight) return;
          const nx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
          const ny = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
          setters.forEach((s) => {
            s.x(nx * 26 * s.depth);
            s.y(ny * 18 * s.depth);
          });
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      aria-labelledby="philosophy-heading"
      className="relative section-y overflow-hidden bg-bone"
    >
      {/* Blueprint grid, masked so it fades toward the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-warm blueprint-grid"
        style={{
          maskImage:
            "radial-gradient(120% 80% at 50% 45%, black 25%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(120% 80% at 50% 45%, black 25%, transparent 78%)",
        }}
      />

      <div className="container-eleva relative">
        <div className="grid gap-16 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* Editorial column */}
          <div className="lg:col-span-4">
            <SectionLabel index="02">Felsefe</SectionLabel>

            <h2
              id="philosophy-heading"
              className="mt-10 display-xl lowercase text-ink"
            >
              <SplitText mode="lines" highlight={["eleva?"]}>
                {"neden\neleva?"}
              </SplitText>
            </h2>

            <p className="mt-10 max-w-[38ch] body-lg text-ink/75">
              Dört ilke, on beş yıldır değişmedi. Her projede yeniden
              sınanıyor, hiçbirinde pazarlık konusu olmuyor.
            </p>

            <dl className="mt-12 space-y-0 border-t border-ink/12">
              {CARDS.map((c, i) => (
                <div
                  key={c.title}
                  className="flex items-baseline gap-5 border-b border-ink/12 py-5"
                >
                  <dt className="label-mono w-7 shrink-0 text-sand">
                    0{i + 1}
                  </dt>
                  <dd className="text-[0.95rem] text-ink/80">{c.title}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Photograph with floating cards */}
          <div className="relative lg:col-span-7 lg:col-start-6">
            <div
              data-philosophy-media
              className="relative aspect-[3/2] w-full overflow-hidden rounded-[var(--radius-lg)] bg-stone md:rounded-[var(--radius-xl)]"
            >
              <div data-philosophy-img className="absolute inset-0 will-change-transform">
                <Image
                  src="/images/philosophy-main.jpg"
                  alt="Derin saçağın altında denize açılan teras; sıva duvarda zeytin gölgesi"
                  fill
                  sizes="(max-width: 1024px) 92vw, 55vw"
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-ink/25 via-transparent to-transparent"
              />
            </div>

            {CARDS.map((c) => (
              <div
                key={c.title}
                data-glass-card
                data-depth={c.depth}
                style={{ opacity: 0 }}
                // Blur radius is kept small on purpose: these cards are
                // transformed every scroll frame by the parallax, and
                // backdrop-filter cost scales with radius — at `blur-xl` this
                // section measured 40ms/frame. A denser background colour
                // carries the glass read instead.
                className={`absolute z-10 hidden w-[62%] max-w-[280px] md:block rounded-[var(--radius-md)] border border-bone/25 bg-bone/70 p-4 backdrop-blur-[6px] md:w-[46%] md:p-5 ${c.pos}`}
              >
                <h3 className="font-display text-[0.98rem] leading-tight tracking-[-0.02em] text-ink md:text-[1.1rem]">
                  {c.title}
                </h3>
                <p className="mt-2 text-[0.78rem] leading-snug text-ink/65">
                  {c.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
