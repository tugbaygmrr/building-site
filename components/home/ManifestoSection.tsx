"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitText from "@/components/ui/SplitText";
import { prefersReducedMotion } from "@/lib/utils";

const COUNTERS = [
  { to: 15, suffix: "+", label: "Yıllık deneyim" },
  { to: 120, suffix: "", label: "Teslim edilen konut" },
];

const IMAGES = [
  {
    src: "/images/manifesto-01.jpg",
    alt: "Eleva One'ın Boğaz'a bakan cephesi, gün batımında",
    caption: "Eleva One — İstanbul",
  },
  {
    src: "/images/manifesto-02.jpg",
    alt: "Vela Villa'nın Ege'ye bakan sonsuzluk havuzlu terası",
    caption: "Vela — Bodrum",
  },
];

export default function ManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();

      /* Counters — tween a plain object and write to textContent so React
         never re-renders 60 times a second. */
      section.querySelectorAll<HTMLElement>("[data-count-to]").forEach((el) => {
        const to = Number(el.dataset.countTo ?? 0);
        const suffix = el.dataset.countSuffix ?? "";
        if (reduced) {
          el.textContent = `${to}${suffix}`;
          return;
        }
        const obj = { value: 0 };
        gsap.to(obj, {
          value: to,
          duration: 2.2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.value)}${suffix}`;
          },
        });
      });

      if (reduced) return;

      /* Images reveal from a clipped mask, then drift on a slow parallax. */
      section.querySelectorAll<HTMLElement>("[data-reveal-image]").forEach((el, i) => {
        const inner = el.querySelector("[data-reveal-inner]");

        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.5,
            ease: "power4.inOut",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          }
        );
        gsap.fromTo(
          inner,
          { scale: 1.35 },
          {
            scale: 1,
            duration: 1.8,
            ease: "power4.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          }
        );

        // NOTE: no vertical parallax on these plates. The frame is the same
        // 3:2 as the source so the photograph fits exactly, which leaves no
        // slack to drift into — any offset would pull the image off its own
        // frame and show the panel behind it.

        gsap.fromTo(
          el.parentElement,
          { y: 60 * (i + 1) },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "top 40%",
              scrub: 1,
            },
          }
        );
      });

      /* Right column copy */
      gsap.fromTo(
        "[data-manifesto-copy] > *",
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-manifesto-copy]", start: "top 85%", once: true },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="manifesto-heading"
      className="relative section-y bg-bone"
    >
      <div className="container-eleva">
        <SectionLabel index="01">Manifesto</SectionLabel>

        <div className="mt-14 md:mt-20">
          <h2 id="manifesto-heading" className="display-xl max-w-[16ch] text-ink">
            <SplitText
              mode="lines"
              highlight={["ritmini", "şekillendiriyoruz."]}
            >
              {"Biz yalnızca yapılar inşa etmiyoruz.\nIşığı, dengeyi ve yaşamın ritmini şekillendiriyoruz."}
            </SplitText>
          </h2>
        </div>

        <div className="mt-16 grid gap-14 md:mt-24 lg:grid-cols-12 lg:gap-10">
          {/* Two architectural plates */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              {IMAGES.map((img, i) => (
                <figure
                  key={img.src}
                  className={i === 1 ? "mt-10 md:mt-20" : undefined}
                >
                  <div
                    data-reveal-image
                    data-cursor="İncele"
                    className="group relative aspect-[3/2] w-full overflow-hidden rounded-[var(--radius-md)] bg-stone md:rounded-[var(--radius-lg)]"
                  >
                    <div
                      data-reveal-inner
                      className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] will-change-transform group-hover:scale-[1.06]"
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(max-width: 1024px) 45vw, 28vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <figcaption className="mt-3 label-mono text-warm">
                    {img.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Copy + counters */}
          <div
            data-manifesto-copy
            className="flex flex-col justify-end gap-8 lg:col-span-4 lg:col-start-9"
          >
            <p className="body-lg text-ink/80">
              Her ELEVA projesi arazinin eğimi, güneşin açısı ve komşu dokunun
              ölçeğiyle başlar. Plan bundan sonra gelir.
            </p>
            <p className="text-[0.95rem] leading-relaxed text-warm">
              2011'den bu yana İstanbul merkezli çalışan ELEVA; konut, rezidans
              ve karma yaşam projelerini tek bir ekiple tasarlıyor ve inşa
              ediyor. Mimari kararı sahada seyreltmeyen, malzemesini ömrü
              boyunca takip eden bir yapım kültürü kuruyoruz.
            </p>

            <div className="mt-2 grid grid-cols-2 gap-6 border-t border-ink/12 pt-8">
              {COUNTERS.map((c) => (
                <div key={c.label}>
                  <div
                    data-count-to={c.to}
                    data-count-suffix={c.suffix}
                    className="font-display text-[3rem] leading-none tracking-[-0.04em] text-ink tabular-nums md:text-[3.75rem]"
                  >
                    0{c.suffix}
                  </div>
                  <div className="mt-3 label-mono text-warm">{c.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
