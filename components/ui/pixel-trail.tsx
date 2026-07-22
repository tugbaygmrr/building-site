"use client";

import React, { useCallback, useId, useMemo, useRef } from "react";
import { motion, useAnimationControls } from "framer-motion";

import { cn } from "@/lib/utils";
import { useDimensions } from "@/components/hooks/use-debounced-dimensions";

interface PixelTrailProps {
  /** Grid cell size in px. Drives how many DOM nodes exist — see note below. */
  pixelSize: number;
  /** How long a lit cell takes to fade back out, in ms. */
  fadeDuration?: number;
  /** Delay before a lit cell starts fading, in ms. */
  delay?: number;
  className?: string;
  pixelClassName?: string;
}

/**
 * A grid of cells that light up under the pointer and fade behind it.
 *
 * Cost note: this renders `rows × columns` motion elements, so `pixelSize` is
 * the performance dial. At 64px over a 1600×800 area that is ~325 nodes, which
 * is fine; halving it quadruples the count. Keep it coarse.
 *
 * Deviations from the upstream snippet, both deliberate:
 *  - Uses React's `useId` instead of the `uuid` package, so no dependency is
 *    added for what is only a unique DOM-id prefix. Colons are stripped
 *    because the id ends up inside `getElementById`.
 *  - `animatePixel` lists its real dependencies. Upstream passed `[]`, which
 *    froze the first `fadeDuration`/`delay` it ever saw.
 */
const PixelTrail: React.FC<PixelTrailProps> = ({
  pixelSize = 20,
  fadeDuration = 500,
  delay = 0,
  className,
  pixelClassName,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dimensions = useDimensions(containerRef);
  const trailId = useId().replace(/:/g, "");

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) / pixelSize);
      const y = Math.floor((e.clientY - rect.top) / pixelSize);

      const pixelElement = document.getElementById(
        `${trailId}-pixel-${x}-${y}`
      );
      if (pixelElement) {
        const animatePixel = (
          pixelElement as HTMLElement & { __animatePixel?: () => void }
        ).__animatePixel;
        if (animatePixel) animatePixel();
      }
    },
    [pixelSize, trailId]
  );

  const columns = useMemo(
    () => Math.ceil(dimensions.width / pixelSize),
    [dimensions.width, pixelSize]
  );
  const rows = useMemo(
    () => Math.ceil(dimensions.height / pixelSize),
    [dimensions.height, pixelSize]
  );

  return (
    <div
      ref={containerRef}
      className={cn("absolute inset-0 h-full w-full", className)}
      onMouseMove={handleMouseMove}
    >
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <PixelDot
              key={`${colIndex}-${rowIndex}`}
              id={`${trailId}-pixel-${colIndex}-${rowIndex}`}
              size={pixelSize}
              fadeDuration={fadeDuration}
              delay={delay}
              className={pixelClassName}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

interface PixelDotProps {
  id: string;
  size: number;
  fadeDuration: number;
  delay: number;
  className?: string;
}

const PixelDot: React.FC<PixelDotProps> = React.memo(
  ({ id, size, fadeDuration, delay, className }) => {
    const controls = useAnimationControls();

    const animatePixel = useCallback(() => {
      controls.start({
        opacity: [1, 0],
        transition: { duration: fadeDuration / 1000, delay: delay / 1000 },
      });
    }, [controls, fadeDuration, delay]);

    // Hang the trigger off the node so the parent can fire it by id without
    // holding a ref to every cell.
    const ref = useCallback(
      (node: HTMLDivElement | null) => {
        if (node) {
          (node as HTMLElement & { __animatePixel?: () => void }).__animatePixel =
            animatePixel;
        }
      },
      [animatePixel]
    );

    return (
      <motion.div
        id={id}
        ref={ref}
        className={className}
        style={{ width: `${size}px`, height: `${size}px` }}
        initial={{ opacity: 0 }}
        animate={controls}
        exit={{ opacity: 0 }}
      />
    );
  }
);

PixelDot.displayName = "PixelDot";

export { PixelTrail };
