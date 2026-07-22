"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap, settleStatic } from "@/lib/gsap";
import MagneticButton from "@/components/ui/MagneticButton";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitText from "@/components/ui/SplitText";
import { prefersReducedMotion } from "@/lib/utils";

const DETAILS = [
  { label: "Telefon", value: "+90 212 373 40 18", href: "tel:+902123734018" },
  { label: "E-posta", value: "studio@eleva.com", href: "mailto:studio@eleva.com" },
  {
    label: "Ofis",
    value: "Meşrutiyet Cd. 71, Beyoğlu — İstanbul",
    href: "https://maps.google.com/?q=Beyoğlu+İstanbul",
  },
];

export default function ContactCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hovering, setHovering] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      settleStatic(
        section,
        "[data-cta-wordmark], [data-cta-detail], [data-cta-button]"
      );
      return;
    }

    const ctx = gsap.context(() => {
      // Oversized wordmark drifts up as the section scrolls through.
      gsap.fromTo(
        "[data-cta-wordmark]",
        { yPercent: 18, opacity: 0 },
        {
          yPercent: -8,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        "[data-cta-detail]",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-cta-details]", start: "top 88%", once: true },
        }
      );

      gsap.fromTo(
        "[data-cta-button]",
        { scale: 0.72, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-cta-button]", start: "top 92%", once: true },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden section-y transition-colors duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)]"
      style={{ backgroundColor: hovering ? "#e9e4da" : "#f3f1ec" }}
    >
      {/* Background wordmark */}
      <div
        data-cta-wordmark
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-4%] flex justify-center will-change-transform"
        style={{ opacity: 0 }}
      >
        <span
          className="font-display leading-[0.72] tracking-[-0.05em] text-ink/[0.055]"
          style={{ fontSize: "clamp(9rem, 30vw, 30rem)" }}
        >
          ELEVA
        </span>
      </div>

      <div className="container-eleva relative">
        <SectionLabel index="07">İletişim</SectionLabel>

        <div className="mt-14 grid gap-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h2 id="contact-heading" className="display-xl max-w-[13ch] text-ink">
              <SplitText mode="lines" highlight={["inşa", "edelim."]}>
                {"Sırada ne varsa\nbirlikte inşa edelim."}
              </SplitText>
            </h2>

            <p className="mt-10 max-w-[42ch] body-lg text-ink/70">
              Arsa değerlendirmesi, fizibilite ya da tasarım görüşmesi —
              projenizin hangi aşamasında olursanız olun, ilk konuşma bizden.
            </p>
          </div>

          {/* Circular magnetic button */}
          <div className="flex justify-center lg:col-span-4 lg:col-start-9 lg:justify-end">
            <MagneticButton
              href="mailto:studio@eleva.com?subject=Yeni%20proje%20görüşmesi"
              strength={0.4}
              innerStrength={0.22}
              ariaLabel="Yeni bir proje başlatmak için e-posta gönderin"
              className="group"
            >
              <span
                data-cta-button
                onMouseEnter={() => setHovering(true)}
                onMouseLeave={() => setHovering(false)}
                className="relative flex h-[13rem] w-[13rem] items-center justify-center rounded-full bg-ink text-bone transition-colors duration-700 group-hover:bg-sand group-hover:text-ink md:h-[16rem] md:w-[16rem]"
                style={{ opacity: 0 }}
              >
                {/* Rotating hairline ring */}
                <span
                  aria-hidden="true"
                  className="absolute inset-[-14px] rounded-full border border-ink/15 transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
                />
                <span className="flex flex-col items-center gap-2">
                  <span className="label-mono">Proje Başlat</span>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                    className="transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1 group-hover:-translate-y-1"
                  >
                    <path
                      d="M3 11L11 3M11 3H4.5M11 3V9.5"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="square"
                    />
                  </svg>
                </span>
              </span>
            </MagneticButton>
          </div>
        </div>

        {/* Contact details */}
        <div
          data-cta-details
          className="mt-24 grid gap-8 border-t border-ink/12 pt-10 md:grid-cols-3"
        >
          {DETAILS.map((d) => (
            <div key={d.label} data-cta-detail style={{ opacity: 0 }}>
              <div className="label-mono text-warm">{d.label}</div>
              <a
                href={d.href}
                className="group mt-3 inline-block font-display text-[1.15rem] tracking-[-0.02em] text-ink md:text-[1.35rem]"
              >
                {d.value}
                <span className="block h-px w-0 bg-sand transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-full" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
