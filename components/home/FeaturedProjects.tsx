"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { projects, type Project } from "@/data/projects";
import SectionLabel from "@/components/ui/SectionLabel";
import { pad, prefersReducedMotion } from "@/lib/utils";

/**
 * Sticky project stack.
 *
 * The section is `n × 100vh` tall with a pinned viewport-height child.
 * Each project is a full-bleed layer stacked in DOM order; scrolling wipes
 * the next layer over the previous one with a clip-path inset while its
 * image un-zooms. Text panels cross-fade on the same segment boundaries,
 * so a single scrubbed timeline drives everything and the two can never
 * drift apart.
 *
 * On reduced motion the layers render as a plain vertical list instead.
 */
export default function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null);
  const [staticMode, setStaticMode] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (prefersReducedMotion()) {
      setStaticMode(true);
      return;
    }

    const ctx = gsap.context(() => {
      const layers = gsap.utils.toArray<HTMLElement>("[data-project-layer]");
      const inners = gsap.utils.toArray<HTMLElement>("[data-project-inner]");
      const panels = gsap.utils.toArray<HTMLElement>("[data-project-panel]");
      const images = gsap.utils.toArray<HTMLElement>("[data-project-image]");
      const counter = section.querySelector<HTMLElement>("[data-project-counter]");
      const steps = layers.length - 1;
      if (steps < 1) return;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => {
            if (!counter) return;
            const active = Math.min(
              layers.length - 1,
              Math.round(self.progress * steps)
            );
            counter.textContent = pad(active + 1);
          },
        },
      });

      // First panel is visible at rest; the rest start hidden.
      gsap.set(panels.slice(1), { opacity: 0, yPercent: 12 });
      // The wipe is done with two counter-moving transforms rather than an
      // animated clip-path. Visually identical — the image stays put while
      // the mask slides up — but transforms are composited, whereas
      // animating clip-path on four full-viewport layers repaints the whole
      // screen every frame and measured as the slowest section on the page.
      gsap.set(layers.slice(1), { yPercent: 100 });
      gsap.set(inners.slice(1), { yPercent: -100 });

      layers.forEach((layer, i) => {
        if (i === 0) return;
        const at = i - 1;

        tl.to(layer, { yPercent: 0, duration: 1 }, at)
          .to(inners[i], { yPercent: 0, duration: 1 }, at)
          // Incoming image settles from an over-scale — the wipe reveals a
          // moving frame rather than a static one.
          .fromTo(
            images[i],
            { scale: 1.25 },
            { scale: 1, duration: 1.2, ease: "power2.out" },
            at
          )
          // Outgoing image drifts back, adding depth to the wipe.
          .to(images[i - 1], { scale: 1.12, duration: 1 }, at)
          .to(panels[i - 1], { opacity: 0, yPercent: -12, duration: 0.42 }, at)
          .fromTo(
            panels[i],
            { opacity: 0, yPercent: 14 },
            { opacity: 1, yPercent: 0, duration: 0.5 },
            at + 0.42
          );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  /* Reduced motion: a plain, scrollable list of the same content. */
  if (staticMode) {
    return (
      <section
        ref={sectionRef}
        id="projects"
        aria-labelledby="projects-heading"
        className="bg-ink-deep text-bone section-y"
      >
        <div className="container-eleva">
          <SectionLabel index="03" tone="light">
            Öne Çıkan Projeler
          </SectionLabel>
          <h2 id="projects-heading" className="sr-only">
            Öne çıkan ELEVA projeleri
          </h2>

          <div className="mt-16 space-y-20">
            {projects.map((project) => (
              <article key={project.id}>
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[var(--radius-lg)]">
                  <Image
                    src={project.image}
                    alt={`${project.name}, ${project.location}`}
                    fill
                    sizes="100vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-8">
                  <ProjectPanel project={project} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="relative bg-ink-deep text-bone"
      style={{ height: `${projects.length * 100}vh` }}
    >
      <h2 id="projects-heading" className="sr-only">
        Öne çıkan ELEVA projeleri
      </h2>

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* ---- stacked media layers ---- */}
        {projects.map((project, i) => (
          <div
            key={project.id}
            data-project-layer
            className="absolute inset-0 overflow-hidden"
            style={{ zIndex: i + 1 }}
          >
            {/* Counter-translates the layer's own slide so the artwork reads
                as revealed in place rather than sliding into frame. */}
            <div data-project-inner className="absolute inset-0">
              <div data-project-image className="absolute inset-0">
                <Image
                  src={project.image}
                  alt={`${project.name}, ${project.location}`}
                  fill
                  priority={i === 0}
                  loading={i === 0 ? undefined : "lazy"}
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/45 to-ink/25"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/80 to-transparent"
              />
            </div>
          </div>
        ))}

        {/* ---- text layer ---- */}
        <div className="pointer-events-none relative z-20 flex h-full flex-col justify-between py-24 md:py-28">
          <div className="container-eleva flex items-center justify-between">
            <SectionLabel index="03" tone="light">
              Öne Çıkan Projeler
            </SectionLabel>
            <div className="label-mono text-stone/60">
              <span data-project-counter className="text-sand">
                01
              </span>
              <span> / {pad(projects.length)}</span>
            </div>
          </div>

          <div className="container-eleva relative">
            {/* All panels occupy the same grid cell so the crossfade has no
                layout cost and the section height never changes. */}
            <div className="grid">
              {projects.map((project, i) => (
                <ProjectPanel
                  key={project.id}
                  project={project}
                  hidden={i !== 0}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The editorial text block for one project — shared by both layouts. */
function ProjectPanel({
  project,
  hidden = false,
}: {
  project: Project;
  hidden?: boolean;
}) {
  return (
    <article
      data-project-panel
      className="pointer-events-auto col-start-1 row-start-1 max-w-[42rem] will-change-transform"
      aria-hidden={hidden ? "true" : undefined}
    >
      <div className="flex items-center gap-5">
        <span className="font-display text-[3rem] leading-none text-sand md:text-[4rem]">
          {pad(project.index)}
        </span>
        <span className="h-px w-14 bg-stone/40" />
        <span className="label-mono text-stone/70">{project.type}</span>
      </div>

      <h3 className="mt-6 display-lg text-bone">{project.name}</h3>

      <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 label-mono text-stone/70">
        <span>{project.location}</span>
        <span>{project.year}</span>
        <span>{project.units}</span>
      </div>

      <p className="mt-6 max-w-[46ch] text-[0.95rem] leading-relaxed text-stone/85">
        {project.description}
      </p>

      <a
        href={`#${project.id}`}
        data-cursor="İncele"
        className="group mt-9 inline-flex items-center gap-4 rounded-full border border-stone/30 py-3 pl-6 pr-3 transition-colors duration-500 hover:border-sand hover:bg-sand/10"
      >
        <span className="label-mono text-bone">Projeyi İncele</span>
        <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-bone text-ink">
          <ArrowUpRight className="absolute transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-x-full group-hover:-translate-y-full" />
          <ArrowUpRight className="absolute -translate-x-full translate-y-full transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      </a>
    </article>
  );
}

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 11L11 3M11 3H4.5M11 3V9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}
