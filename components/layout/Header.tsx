"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { navLinks } from "@/data/projects";
import { useSmoothScroll } from "./SmoothScroll";
import { cn, pad, prefersReducedMotion } from "@/lib/utils";

/**
 * Fixed header.
 *
 * Two behaviours, both driven off scroll:
 *  – past ~90vh the bar contracts and gains a blurred backdrop;
 *  – scrolling down hides it, scrolling up brings it back.
 *
 * Nav links use a doubled label inside a mask: the visible copy slides out
 * upward while its clone slides in from below, so the letters appear to
 * roll vertically rather than fade.
 */
export default function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { stop, start, scrollTo } = useSmoothScroll();

  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;

      const shell = el.querySelector("[data-header-shell]");

      const condense = gsap.timeline({ paused: true }).to(shell, {
        paddingTop: 14,
        paddingBottom: 14,
        backgroundColor: "rgba(243,241,236,0.72)",
        backdropFilter: "blur(14px)",
        borderColor: "rgba(138,135,129,0.18)",
        duration: 0.6,
        ease: "power2.out",
      });

      ScrollTrigger.create({
        start: "top -90",
        end: 99999,
        onUpdate: (self) => {
          if (self.progress > 0 || self.scroll() > 90) condense.play();
          else condense.reverse();
        },
      });

      // The hero opens on a full-screen intro panel and then plays the
      // scrubbed video; the header stays out of the way for both and only
      // arrives once the section is done. It starts hidden rather than
      // animating away, so the first paint is just the panel.
      const hero = document.querySelector("#top");
      if (hero) {
        gsap.set(el, { yPercent: -130 });
        ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            inHeroRef.current = self.progress < 1;
          },
          onLeave: () => {
            inHeroRef.current = false;
            gsap.to(el, { yPercent: 0, duration: 0.7, ease: "power3.out" });
          },
          onEnterBack: () => {
            inHeroRef.current = true;
            if (!openRef.current) {
              gsap.to(el, { yPercent: -130, duration: 0.5, ease: "power3.in" });
            }
          },
        });
      }

      // NOTE: there is deliberately no directional hide-on-scroll-down rule.
      // The header has exactly two states — hidden for the whole hero, then
      // pinned for the rest of the page. Adding a directional rule on top
      // made it duck away again the moment the hero handed over, which read
      // as the arrival being undone.
    }, el);

    return () => ctx.revert();
  }, []);

  // Read inside ScrollTrigger callbacks without re-creating the triggers.
  const openRef = useRef(false);
  const inHeroRef = useRef(true);
  useEffect(() => {
    openRef.current = menuOpen;
    if (menuOpen) {
      stop();
      gsap.to(headerRef.current, { yPercent: 0, duration: 0.4 });
    } else {
      start();
      // Closing the menu while still inside the hero returns it to hidden.
      if (inHeroRef.current) {
        gsap.to(headerRef.current, { yPercent: -130, duration: 0.4 });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuOpen]);

  // Escape closes the overlay menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const go = useCallback(
    (href: string) => {
      setMenuOpen(false);
      // Let the overlay begin closing before the scroll starts.
      window.setTimeout(() => scrollTo(href, -20), 120);
    },
    [scrollTo]
  );

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-[100] will-change-transform"
      >
        <div
          data-header-shell
          className="container-eleva flex items-center justify-between border-b border-transparent py-6 md:py-8"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              go("#top");
            }}
            aria-label="ELEVA — ana sayfa"
            className="font-display text-[1.35rem] leading-none tracking-[-0.03em] text-ink md:text-[1.6rem]"
          >
            ELEVA
            <span className="text-sand">.</span>
          </a>

          <nav
            aria-label="Ana menü"
            className="pointer-events-auto hidden items-center gap-9 lg:flex"
          >
            {navLinks.map((link) => (
              <RollLink key={link.href} label={link.label} onClick={() => go(link.href)} />
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                go("#projects");
              }}
              data-cursor="Keşfet"
              className="hidden rounded-full border border-ink/20 px-5 py-2.5 label-mono text-ink transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-bone md:inline-block"
            >
              Projeleri Keşfet
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="eleva-menu"
              className="group flex h-11 w-11 items-center justify-center rounded-full border border-ink/20 transition-colors duration-500 hover:border-ink/60 lg:hidden"
            >
              <span className="sr-only">{menuOpen ? "Menüyü kapat" : "Menüyü aç"}</span>
              <span className="relative block h-3 w-5">
                <span
                  className={cn(
                    "absolute left-0 block h-px w-full bg-ink transition-all duration-500 ease-[cubic-bezier(.76,0,.24,1)]",
                    menuOpen ? "top-1/2 rotate-45" : "top-0"
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 block h-px w-full bg-ink transition-all duration-500 ease-[cubic-bezier(.76,0,.24,1)]",
                    menuOpen ? "top-1/2 -rotate-45" : "top-full"
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="eleva-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[95] bg-ink-deep text-bone"
          >
            <div className="container-eleva flex h-full flex-col justify-between pb-12 pt-32">
              <nav aria-label="Mobil menü" className="flex flex-col">
                {navLinks.map((link, i) => (
                  <motion.button
                    key={link.href}
                    type="button"
                    onClick={() => go(link.href)}
                    initial={{ y: 60, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{
                      duration: 0.8,
                      delay: 0.25 + i * 0.07,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group flex items-baseline gap-4 border-b border-bone/12 py-5 text-left"
                  >
                    <span className="label-mono text-warm">{pad(i + 1)}</span>
                    <span className="display-lg lowercase transition-transform duration-500 group-hover:translate-x-2">
                      {link.label}
                    </span>
                  </motion.button>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="flex flex-col gap-2 label-mono text-stone/60"
              >
                <span>İstanbul / Türkiye</span>
                <a href="mailto:studio@eleva.com" className="text-sand">
                  studio@eleva.com
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Nav item whose label rolls vertically on hover. */
function RollLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group block py-1 label-mono text-ink"
    >
      {/* The mask has to hug the text box exactly. Putting `overflow-hidden`
          on the padded button instead left the button's bottom padding inside
          the clip area, so the incoming sand-coloured clone sat a few pixels
          proud of the mask and was visible at rest. */}
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-[550ms] ease-[cubic-bezier(.76,0,.24,1)] group-hover:-translate-y-full">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full text-sand transition-transform duration-[550ms] ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0"
        >
          {label}
        </span>
      </span>
    </button>
  );
}
