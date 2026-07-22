"use client";

import { useEffect, useState } from "react";
import SectionLabel from "@/components/ui/SectionLabel";
import { PixelTrail } from "@/components/ui/pixel-trail";
import { useScreenSize } from "@/components/hooks/use-screen-size";
import { isTouchDevice, prefersReducedMotion } from "@/lib/utils";

/**
 * Brand interlude between the project stack and the numbers.
 *
 * The interaction is the argument: the pointer leaves a fading trace across
 * the field, the way a building leaves one on its site. Nothing here is
 * clickable, so the content layer is inert and the whole surface belongs to
 * the trail.
 */
export default function PixelTrailSection() {
  const screenSize = useScreenSize();
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    // The grid is hundreds of DOM nodes that only ever react to a mouse.
    // Rendering it for a touch screen — or for someone who asked for less
    // motion — is pure cost with nothing in return.
    setInteractive(!isTouchDevice() && !prefersReducedMotion());
  }, []);

  return (
    <section
      aria-labelledby="trace-heading"
      className="relative flex min-h-[88svh] items-center overflow-hidden bg-ink-deep"
    >
      {interactive && (
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <PixelTrail
            pixelSize={screenSize.lessThan("md") ? 44 : 68}
            fadeDuration={900}
            delay={80}
            pixelClassName="rounded-full bg-sand/70"
          />
        </div>
      )}

      {/* Inert: the pointer has to reach the trail underneath. */}
      <div className="pointer-events-none relative z-10 w-full">
        <div className="container-eleva">
          <SectionLabel index="04" tone="light">
            İz
          </SectionLabel>

          <div className="mt-16 flex flex-col items-center text-center md:mt-20">
            <h2
              id="trace-heading"
              className="hero-intro-word text-bone"
            >
              ELEVA
            </h2>

            <p className="mt-10 max-w-[34ch] body-lg text-stone/75 md:mt-12">
              Her yapı, dokunduğu yeri değiştirir. Mesele, bıraktığı izin
              yerinde kalmaya değer olması.
            </p>

            {interactive && (
              <span className="mt-12 label-mono text-warm/70">
                İmleci alanın üzerinde gezdirin
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
