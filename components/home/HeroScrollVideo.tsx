"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, settleStatic } from "@/lib/gsap";
import {
  isLowPowerDevice,
  isTouchDevice,

  prefersReducedMotion,
} from "@/lib/utils";

type HeroScrollVideoProps = {
  src?: string;
  mobileSrc?: string;
  poster?: string;
};

/**
 * The hero runs in three phases across its pinned scroll range:
 *
 *   0 → INTRO_END      dark panel with the ELEVA wordmark lifts away
 *   INTRO_END → VIDEO_COMPLETE_AT   the video scrubs from first to last frame
 *   VIDEO_COMPLETE_AT → 1           last frame holds, hand-off to the page
 *
 * The video deliberately finishes before the section does. Mapping it to the
 * full range means the final second only arrives while the hero is already
 * sliding out of view, so the ending is never actually seen.
 */
const INTRO_END = 0.16;
const VIDEO_COMPLETE_AT = 0.78;

const INTRO_LETTERS = ["E", "L", "E", "V", "A"];

const STATS = [
  { value: "15+", label: "Yıllık Deneyim" },
  { value: "120", label: "Teslim Edilen Konut" },
  { value: "8", label: "İmza Proje" },
];

/**
 * Scroll-scrubbed hero.
 *
 * The video never plays. Its `currentTime` is written every animation frame
 * from an interpolated value that chases the ScrollTrigger progress, so
 * scrolling down seeks forward and scrolling up seeks backward, frame by
 * frame, with none of the stepping you get from writing raw scrub progress
 * straight onto the element.
 *
 * Three things make this behave in production:
 *  1. `duration` is only trusted after `loadedmetadata`; before that the
 *     scrubber stays parked and the poster carries the section.
 *  2. The rAF loop exits early when the delta is below one frame's worth of
 *     time (~1/30s), which stops the decoder thrashing while idle.
 *  3. Low-power / reduced-motion / data-saver clients never mount the video
 *     at all — they get the poster and the identical layout, so there is no
 *     layout shift between the two paths.
 */
export default function HeroScrollVideo({
  src = "/videos/hero.mp4",
  mobileSrc,
  poster = "/images/hero-poster.jpg",
}: HeroScrollVideoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Scrub state lives in refs — none of it should cause a React render.
  const targetTimeRef = useRef(0);
  const currentTimeRef = useRef(0);
  const durationRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [useVideo, setUseVideo] = useState(false);
  const [ready, setReady] = useState(false);

  /* ------------------------------------------------ capability gating --- */

  useEffect(() => {
    if (prefersReducedMotion() || isLowPowerDevice()) {
      setUseVideo(false);
      return;
    }
    setUseVideo(true);
  }, []);

  /* --------------------------------------------------- metadata + rAF --- */

  const handleMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;

    durationRef.current = video.duration;
    // Park on the first frame; some browsers show nothing until a seek.
    try {
      video.currentTime = 0.001;
    } catch {
      /* seeking before the buffer is ready — harmless, retried by the loop */
    }
    setReady(true);
    // The video box participates in layout; re-measure once it is real.
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    if (!useVideo || !ready) return;

    // Encoded frame rate. Asking for a finer step than the file actually
    // contains cannot produce a new picture — it only costs a seek.
    const VIDEO_FPS = 24;
    const MIN_DELTA = 1 / VIDEO_FPS;
    // …and neither can seeking more often than the file has frames. The rAF
    // loop runs at 60Hz; without this the decoder was asked for ~60 seeks a
    // second on a 24fps file, so more than half the work was thrown away.
    const MIN_SEEK_INTERVAL_MS = 1000 / VIDEO_FPS;
    // How aggressively playback chases the scroll position. Lower = softer,
    // but too low and the video is still catching up after the section has
    // scrolled past — measured ~2s of video behind at 0.12.
    const SMOOTHING = 0.28;

    let lastSeekAt = 0;

    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);

      const video = videoRef.current;
      const duration = durationRef.current;
      if (!video || duration <= 0) return;

      // Adaptive chase. A fixed lerp factor produces lag *proportional to
      // scroll speed*: measured ~3.4s behind on a fast flick, so the last
      // 40% of the video only arrived after the hero had scrolled away.
      // Easing harder the further behind we are bounds the lag to a couple
      // of frames at any scroll speed, while small gaps still glide.
      const gap = targetTimeRef.current - currentTimeRef.current;
      const ease = Math.min(0.85, SMOOTHING + Math.abs(gap) * 0.3);
      currentTimeRef.current += gap * ease;

      const delta = Math.abs(currentTimeRef.current - video.currentTime);
      if (delta < MIN_DELTA) return;
      if (now - lastSeekAt < MIN_SEEK_INTERVAL_MS) return;

      // Skip the write only when the decoder is *already busy* and we are
      // *already close*. Skipping unconditionally starves the scrubber and
      // leaves it seconds behind (that bug hid the video's ending); never
      // skipping queues a fresh seek every single frame, which measured as
      // ~8ms/frame of decode. This keeps catch-up instant while letting the
      // decoder retire work when the gap is already imperceptible.
      if (video.seeking && Math.abs(gap) < 0.15) return;

      try {
        // Clamp just inside the last frame: seeking exactly to `duration`
        // is a no-op in some browsers and would strand the final frame.
        video.currentTime = Math.min(
          Math.max(currentTimeRef.current, 0),
          duration - 0.01
        );
        lastSeekAt = now;
      } catch {
        /* transient InvalidStateError during source swap — skip this frame */
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [useVideo, ready]);

  /* ---------------------------------------------------------- entrance --- */

  /**
   * Plays once on mount. There is no preloader in front of it, so the reveal
   * is the first thing the visitor sees; the short delay just lets fonts
   * settle so the mask height is measured against the final glyphs.
   */
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      // The intro panel is lifted by a scrubbed timeline that never runs
      // under reduced motion, so it would sit over the hero forever. Take it
      // out of the layout entirely and show the section directly.
      gsap.set(section.querySelectorAll("[data-hero-intro]"), { display: "none" });
      settleStatic(
        section,
        "[data-hero-fade], [data-hero-outro], [data-hero-scroll]"
      );
      return;
    }

    const ctx = gsap.context(() => {
      // Only the intro panel animates on load. Everything that sits over the
      // video is revealed later, by the scroll timeline, once the panel has
      // lifted — otherwise it would play its entrance behind the panel.
      gsap
        .timeline({ delay: 0.15, defaults: { ease: "expo.out" } })
        .fromTo(
          "[data-intro-letter]",
          { yPercent: 118, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 1.4, stagger: 0.075 }
        )
        .fromTo(
          "[data-intro-dot]",
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.8 },
          0.75
        )
        .fromTo(
          "[data-intro-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.3, ease: "power4.inOut" },
          0.6
        )
        .fromTo(
          "[data-intro-meta]",
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.09 },
          0.8
        );

      gsap.set(["[data-hero-fade]", "[data-hero-outro]", "[data-hero-scroll]"], {
        opacity: 0,
      });
    }, section);

    return () => ctx.revert();
  }, []);

  /* ------------------------------------------------------ scroll story --- */

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = prefersReducedMotion();
    const touch = isTouchDevice();

    const ctx = gsap.context(() => {
      /* -- 1. video scrub ------------------------------------------------ */
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const duration = durationRef.current;
          if (duration <= 0) return;
          // Video owns only the middle phase; it stays parked on frame one
          // behind the intro panel and holds its last frame afterwards.
          const p = Math.min(
            1,
            Math.max(0, (self.progress - INTRO_END) / (VIDEO_COMPLETE_AT - INTRO_END))
          );
          targetTimeRef.current = p * duration;
        },
      });

      if (reduced) return;

      /* -- 1b. intro panel lifts, then the overlay copy fades in --------- */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            // The panel's whole journey happens inside the first phase.
            end: () => `+=${section.offsetHeight * INTRO_END}`,
            scrub: 0.6,
          },
        })
        .to("[data-hero-intro]", {
          yPercent: -100,
          ease: "power2.inOut",
          duration: 1,
        })
        .to(
          ["[data-intro-letter]", "[data-intro-dot]"],
          // The wordmark drifts slower than the panel so it is still leaving
          // as the panel clears — a flat slide reads as a single stiff plate.
          { yPercent: -45, opacity: 0, ease: "power2.in", duration: 0.8 },
          0
        )
        .to(
          ["[data-intro-meta]", "[data-intro-rule]"],
          { opacity: 0, ease: "power2.in", duration: 0.45 },
          0
        )
        .fromTo(
          ["[data-hero-fade]", "[data-hero-outro]"],
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.5 },
          0.65
        )
        .fromTo(
          "[data-hero-scroll]",
          { opacity: 0 },
          { opacity: 1, duration: 0.4 },
          0.8
        );

      /* -- 2. frame: rounded card → full bleed → back ------------------- */
      const frame = section.querySelector("[data-hero-frame]");
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            // Starts only once the intro panel has cleared, so the frame is
            // not caught mid-expansion the moment the video is uncovered.
            start: () => `top+=${section.offsetHeight * INTRO_END} top`,
            end: "bottom bottom",
            scrub: 0.8,
          },
        })
        .fromTo(
          frame,
          {
            // Inset card with generous radius.
            "--frame-inset": "3.5rem",
            "--frame-radius": "40px",
            scale: 1,
          },
          {
            "--frame-inset": "0rem",
            "--frame-radius": "0px",
            duration: 1,
            ease: "power2.inOut",
          }
        )
        // Hold full bleed through the middle of the section…
        .to(frame, { duration: 2.2 })
        // …then contract again to hand off to the manifesto.
        .to(frame, {
          "--frame-inset": "5rem",
          "--frame-radius": "48px",
          scale: 0.94,
          duration: 1,
          ease: "power2.inOut",
        });

      /* -- 3. overlay copy leaves once the video has finished ------------ */
      // Must not start before the video is done: this timeline used to run
      // from the top of the section, so it was fading the copy out while the
      // intro timeline was still fading it in and the caption never appeared.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: () => `top+=${section.offsetHeight * VIDEO_COMPLETE_AT} top`,
            end: "bottom bottom",
            scrub: 1,
          },
        })
        // Fades the eyebrow and caption rows, not the elements inside them:
        // those are owned by the entrance timeline and tweening the same
        // properties from two places makes the start values race.
        //
        // They have to leave with everything else — being bone-coloured, once
        // the frame contracts at the end of the section they would sit on the
        // bone page background and vanish mid-letter instead of reading as a
        // deliberate exit.
        .to(
          "[data-hero-outro]",
          { yPercent: -35, opacity: 0, ease: "power2.in" },
          0
        )
        .to("[data-hero-scroll]", { opacity: 0, duration: 0.4, ease: "none" }, 0);

      // The scroll hint has done its job as soon as the video is moving.
      gsap.to("[data-hero-scroll]", {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: () => `top+=${section.offsetHeight * INTRO_END} top`,
          end: () => `top+=${section.offsetHeight * (INTRO_END + 0.08)} top`,
          scrub: true,
        },
      });

      /* -- 4. pointer parallax (desktop only) ---------------------------- */
      if (!touch) {
        const xTo = gsap.quickTo("[data-hero-type]", "x", {
          duration: 1.2,
          ease: "power3.out",
        });
        const yTo = gsap.quickTo("[data-hero-type]", "y", {
          duration: 1.2,
          ease: "power3.out",
        });
        const vxTo = gsap.quickTo("[data-hero-media]", "x", {
          duration: 1.6,
          ease: "power3.out",
        });
        const vyTo = gsap.quickTo("[data-hero-media]", "y", {
          duration: 1.6,
          ease: "power3.out",
        });
        const onPointer = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          xTo(nx * -22);
          yTo(ny * -14);
          vxTo(nx * 18);
          vyTo(ny * 12);
        };

        window.addEventListener("pointermove", onPointer, { passive: true });
        return () => window.removeEventListener("pointermove", onPointer);
      }
    }, section);

    return () => ctx.revert();
  }, []);

  /* ------------------------------------------------------------ render --- */

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="ELEVA Rezidansları"
      className="relative h-[340vh] bg-ink-deep md:h-[380vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* -------- intro panel --------
            Covers everything until the first scroll lifts it away. The header
            and the hero's own copy stay hidden behind it, so the page opens
            on nothing but the wordmark, framed like a drawing sheet: hairline
            rules, mono corner labels, one sand accent. */}
        <div
          data-hero-intro
          className="absolute inset-0 z-30 bg-ink-deep will-change-transform"
        >
          {/* Architectural grid, fading out toward the edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 text-bone blueprint-grid opacity-[0.16]"
            style={{
              maskImage:
                "radial-gradient(110% 75% at 50% 50%, black 20%, transparent 75%)",
              WebkitMaskImage:
                "radial-gradient(110% 75% at 50% 50%, black 20%, transparent 75%)",
            }}
          />

          <div className="relative flex h-full flex-col justify-between py-8 md:py-10">
            {/* top rail */}
            <div
              data-intro-meta
              className="container-eleva flex items-start justify-between label-mono text-stone/40"
              style={{ opacity: 0 }}
            >
              <span>(ELEVA)</span>
              <span className="hidden sm:block">Beyoğlu — İstanbul</span>
              <span>Kuruluş 2011</span>
            </div>

            {/* wordmark */}
            <div className="container-eleva">
              <h1 className="flex items-end justify-center">
                {INTRO_LETTERS.map((letter, i) => (
                  <span
                    key={i}
                    className="block overflow-hidden pb-[0.12em] -mb-[0.12em]"
                  >
                    <span
                      data-intro-letter
                      className="hero-intro-word block text-bone"
                      style={{ opacity: 0 }}
                    >
                      {letter}
                    </span>
                  </span>
                ))}
                <span
                  data-intro-dot
                  aria-hidden="true"
                  className="mb-[0.14em] ml-[0.06em] block h-[0.11em] w-[0.11em] rounded-full bg-sand"
                  style={{
                    opacity: 0,
                    fontSize: "clamp(3rem, 13vw, 15rem)",
                  }}
                />
              </h1>

              <div className="mx-auto mt-8 flex max-w-[34rem] items-center gap-5 md:mt-10">
                <span
                  data-intro-rule
                  aria-hidden="true"
                  className="h-px flex-1 origin-right bg-bone/15"
                  style={{ transform: "scaleX(0)" }}
                />
                <span
                  data-intro-meta
                  className="label-mono shrink-0 text-stone/55"
                  style={{ opacity: 0 }}
                >
                  Yaşamı Yükselten Yapılar
                </span>
                <span
                  data-intro-rule
                  aria-hidden="true"
                  className="h-px flex-1 origin-left bg-bone/15"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>

            {/* bottom rail */}
            <div
              data-intro-meta
              className="container-eleva flex items-end justify-between label-mono text-stone/40"
              style={{ opacity: 0 }}
            >
              <span className="hidden sm:block">Lüks konut · Rezidans · Villa</span>
              <span className="flex items-center gap-3 text-stone/55">
                Keşfetmek için kaydırın
                <span className="relative block h-8 w-px overflow-hidden bg-bone/15">
                  <span className="absolute inset-x-0 top-0 block h-1/2 animate-[heroScroll_2.4s_cubic-bezier(.76,0,.24,1)_infinite] bg-sand" />
                </span>
              </span>
              <span className="hidden sm:block">TR — 41°N 28°E</span>
            </div>
          </div>
        </div>

        {/* -------- media frame -------- */}
        <div
          data-hero-frame
          className="absolute inset-0"
          style={
            {
              "--frame-inset": "3.5rem",
              "--frame-radius": "40px",
              padding: "var(--frame-inset)",
            } as React.CSSProperties
          }
        >
          <div
            className="relative h-full w-full overflow-hidden bg-ink-deep"
            style={{ borderRadius: "var(--frame-radius)" }}
          >
            <div data-hero-media className="absolute inset-[-4%] h-[108%] w-[108%]">
              {useVideo ? (
                <video
                  ref={videoRef}
                  onLoadedMetadata={handleMetadata}
                  poster={poster}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  // Explicitly NOT autoplay / loop — scroll owns the timeline.
                  className="h-full w-full object-cover"
                  aria-hidden="true"
                >
                  {mobileSrc && (
                    <source
                      src={mobileSrc}
                      type="video/mp4"
                      media="(max-width: 767px)"
                    />
                  )}
                  <source src={src} type="video/mp4" />
                </video>
              ) : (
                // Fallback: identical box, no decoder cost.
                <div
                  className="h-full w-full bg-ink-deep bg-cover bg-center"
                  style={{ backgroundImage: `url(${poster})` }}
                  aria-hidden="true"
                />
              )}
            </div>

            {/* Corner ticks — a drawing-sheet cue that frames the footage
                without laying another translucent panel over it. */}
            {[
              "left-5 top-5 border-l border-t",
              "right-5 top-5 border-r border-t",
              "left-5 bottom-5 border-l border-b",
              "right-5 bottom-5 border-r border-b",
            ].map((pos) => (
              <span
                key={pos}
                data-hero-fade
                aria-hidden="true"
                className={`pointer-events-none absolute h-7 w-7 border-bone/35 md:h-9 md:w-9 ${pos}`}
                style={{ opacity: 0 }}
              />
            ))}

            {/* No flat overlay — the footage carries the section at full
                brightness. Only a soft bottom scrim remains, purely so the
                caption and stats stay legible over bright frames. */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/30 to-transparent"
            />
          </div>
        </div>

        {/* -------- type layer -------- */}
        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between py-24 md:py-28">
          <div data-hero-outro className="container-eleva">
            <div className="flex items-center justify-between">
              <p
                data-hero-fade
                className="flex items-center gap-4 label-mono text-bone/70"
                style={{ opacity: 0 }}
              >
                <span>(ELEVA)</span>
                <span aria-hidden="true" className="h-px w-10 bg-bone/30" />
                <span>Beyoğlu — İstanbul</span>
              </p>
              <p
                data-hero-fade
                className="hidden label-mono text-bone/60 md:block"
                style={{ opacity: 0 }}
              >
                2011 — 2026
              </p>
            </div>
          </div>

          {/* The wordmark now lives in the intro panel, not over the video. */}
          <div data-hero-type aria-hidden="true" className="container-eleva" />

          <div data-hero-outro className="container-eleva">
            <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
              <p
                data-hero-fade
                className="max-w-[34ch] body-lg text-bone/85"
                style={{ opacity: 0 }}
              >
                Işık, denge ve insan deneyimi etrafında şekillenen çağdaş
                yaşam alanları.
              </p>

              {/* Hairline dividers rather than gaps alone — the stats read as
                  one instrument panel instead of three floating numbers. */}
              <div className="flex flex-wrap items-stretch">
                {STATS.map((stat, i) => (
                  <div
                    key={stat.label}
                    data-hero-fade
                    style={{ opacity: 0 }}
                    className={
                      i === 0
                        ? "pr-8 md:pr-12"
                        : "border-l border-bone/20 pl-8 pr-8 last:pr-0 md:pl-12 md:pr-12"
                    }
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-[2rem] leading-none text-bone md:text-[2.6rem]">
                        {stat.value}
                      </span>
                    </div>
                    <div className="mt-2.5 label-mono text-stone/70">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* -------- scroll indicator -------- */}
        <div
          data-hero-scroll
          className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-3"
        >
          <span className="label-mono text-bone/55">Keşfetmek için kaydırın</span>
          <span className="relative block h-10 w-px overflow-hidden bg-bone/20">
            <span className="absolute inset-x-0 top-0 block h-1/2 animate-[heroScroll_2.4s_cubic-bezier(.76,0,.24,1)_infinite] bg-sand" />
          </span>
        </div>
      </div>
    </section>
  );
}
