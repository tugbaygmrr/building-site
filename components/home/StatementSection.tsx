"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap, settleStatic } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/utils";

const LINE = "Beklentinin ötesinde yükselen yapılar.";

/**
 * Full-bleed statement.
 *
 * The marquee is scroll-driven, not looped: the row only moves while the
 * section is in view and stops the moment scrolling stops. A permanently
 * running loop is the fastest way to make a page feel cheap, so the copy is
 * duplicated just enough to cover the widest viewport and no further.
 *
 * The type sits in `mix-blend-mode: difference` over a slowly drifting
 * photograph, so the words invert against whatever is behind them.
 */
export default function StatementSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      settleStatic(section, "[data-statement-sub]");
      return;
    }

    const ctx = gsap.context(() => {
      // The row starts flush left and travels one full copy-width, so the
      // sentence is read from its first word.
      //
      // Motion starts at `top 60%`, not `top bottom`. Beginning the travel the
      // moment the section clipped the bottom of the viewport meant the line
      // had already slid a long way by the time the reader actually arrived —
      // they landed mid-sentence with the opening words already gone past the
      // left edge. Now it sits still while the section comes into view, and
      // only moves once there is something to read.
      gsap.fromTo(
        "[data-marquee]",
        { xPercent: 0 },
        {
          xPercent: -50,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 60%",
            end: "bottom top",
            scrub: 1.1,
          },
        }
      );

      gsap.fromTo(
        "[data-statement-media]",
        { scale: 1.22, yPercent: -6 },
        {
          scale: 1,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        "[data-statement-sub]",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: section, start: "top 65%", once: true },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="ELEVA manifesto cümlesi"
      className="relative flex min-h-[86svh] items-center overflow-hidden bg-ink-deep py-28"
    >
      {/* Background architectural detail */}
      <div
        data-statement-media
        aria-hidden="true"
        className="absolute inset-[-8%] h-[116%] w-[116%] will-change-transform"
      >
        <Image
          src="/images/statement-bg.jpg"
          alt=""
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover opacity-45 grayscale"
        />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-ink/45" />

      <div className="relative w-full">
        {/* Marquee row — aria-hidden, the accessible copy is below */}
        <div
          data-marquee
          aria-hidden="true"
          // Left padding matches the page gutter so the sentence begins on the
          // same margin as every other section rather than kissing the
          // viewport edge.
          className="flex w-max gap-[6vw] whitespace-nowrap pl-5 will-change-transform mix-blend-difference md:pl-10 xl:pl-16"
        >
          {[0, 1].map((copy) => (
            <span
              key={copy}
              className="font-display text-bone"
              style={{
                fontSize: "clamp(3rem, 11vw, 13rem)",
                lineHeight: 0.9,
                letterSpacing: "-0.04em",
              }}
            >
              {LINE}
            </span>
          ))}
        </div>

        <h2 className="sr-only">{LINE}</h2>

        <div className="container-eleva mt-16 md:mt-24">
          <div
            data-statement-sub
            className="ml-auto max-w-[38ch] border-l border-sand/50 pl-6"
            style={{ opacity: 0 }}
          >
            <p className="body-lg text-stone/85">
              Yükseklik bir ölçü değil, bir beklenti. ELEVA'da her kat, altında
              kalanın yaşam kalitesini artırmak zorunda.
            </p>
            <p className="mt-5 label-mono text-sand">
              Yaşamı Yükselten Yapılar.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
