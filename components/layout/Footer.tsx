"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, settleStatic } from "@/lib/gsap";
import { navLinks } from "@/data/projects";
import { prefersReducedMotion } from "@/lib/utils";

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "Behance", href: "https://behance.net" },
];

const LETTERS = ["E", "L", "E", "V", "A"];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    if (prefersReducedMotion()) {
      settleStatic(footer, "[data-footer-letter], [data-footer-col]");
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-footer-letter]",
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.4,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-footer-wordmark]", start: "top 92%", once: true },
        }
      );

      gsap.fromTo(
        "[data-footer-col]",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: footer, start: "top 80%", once: true },
        }
      );
    }, footer);

    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footerRef} className="relative bg-ink-deep text-bone">
      <div className="container-eleva pb-10 pt-24 md:pt-28">
        <div className="grid gap-12 md:grid-cols-12">
          <div data-footer-col className="md:col-span-4" style={{ opacity: 0 }}>
            <p className="label-mono text-warm">Stüdyo</p>
            <p className="mt-4 max-w-[30ch] text-[0.95rem] leading-relaxed text-stone/80">
              Meşrutiyet Cd. 71
              <br />
              Beyoğlu, İstanbul
              <br />
              Türkiye
            </p>
          </div>

          <nav
            data-footer-col
            aria-label="Alt menü"
            className="md:col-span-3"
            style={{ opacity: 0 }}
          >
            <p className="label-mono text-warm">Menü</p>
            <ul className="mt-4 space-y-2">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="group inline-block text-[0.95rem] text-stone/80 transition-colors duration-500 hover:text-bone"
                  >
                    {link.label}
                    <span className="block h-px w-0 bg-sand transition-[width] duration-500 group-hover:w-full" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div data-footer-col className="md:col-span-3" style={{ opacity: 0 }}>
            <p className="label-mono text-warm">Sosyal</p>
            <ul className="mt-4 space-y-2">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-block text-[0.95rem] text-stone/80 transition-colors duration-500 hover:text-bone"
                  >
                    {s.label}
                    <span className="block h-px w-0 bg-sand transition-[width] duration-500 group-hover:w-full" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div data-footer-col className="md:col-span-2" style={{ opacity: 0 }}>
            <p className="label-mono text-warm">İletişim</p>
            <a
              href="mailto:studio@eleva.com"
              className="mt-4 inline-block text-[0.95rem] text-sand"
            >
              studio@eleva.com
            </a>
          </div>
        </div>

        {/* Oversized wordmark — letters rise from the baseline */}
        <div
          data-footer-wordmark
          aria-hidden="true"
          className="mt-20 flex w-full justify-between overflow-hidden md:mt-28"
        >
          {LETTERS.map((letter, i) => (
            <span key={i} className="block overflow-hidden pb-[0.06em]">
              <span
                data-footer-letter
                className="block font-display leading-[0.78] tracking-[-0.04em] text-bone will-change-transform"
                style={{
                  fontSize: "clamp(3.5rem, 18vw, 16rem)",
                  opacity: 0,
                }}
              >
                {letter}
              </span>
            </span>
          ))}
        </div>
        <span className="sr-only">ELEVA</span>

        <div className="mt-10 flex flex-col gap-4 border-t border-bone/12 pt-7 label-mono text-stone/55 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} ELEVA — Tüm hakları saklıdır.</span>
          <span className="text-sand">Yaşamı Yükselten Yapılar.</span>
          <span>İstanbul / Türkiye</span>
        </div>
      </div>
    </footer>
  );
}
