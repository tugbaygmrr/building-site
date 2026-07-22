"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { gsap } from "@/lib/gsap";
import { cn, isTouchDevice, prefersReducedMotion } from "@/lib/utils";

type MagneticButtonProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
  /** How far the element is allowed to travel toward the pointer, in px. */
  strength?: number;
  /** Inner content travels further than the shell for a parallax feel. */
  innerStrength?: number;
  cursor?: string;
  ariaLabel?: string;
};

/**
 * Pointer-attracted button. The shell follows the cursor within its own
 * bounds and springs back on leave. Disabled on coarse pointers and when
 * reduced motion is requested — in both cases it degrades to a plain
 * anchor/button with no behavioural loss.
 */
export default function MagneticButton({
  children,
  href,
  onClick,
  className,
  strength = 0.35,
  innerStrength = 0.18,
  cursor,
  ariaLabel,
}: MagneticButtonProps) {
  const shellRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    enabledRef.current = !isTouchDevice() && !prefersReducedMotion();
  }, []);

  const handleMove = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      const shell = shellRef.current;
      if (!shell || !enabledRef.current) return;

      const rect = shell.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);

      gsap.to(shell, {
        x: relX * strength,
        y: relY * strength,
        duration: 0.9,
        ease: "power3.out",
      });
      gsap.to(innerRef.current, {
        x: relX * innerStrength,
        y: relY * innerStrength,
        duration: 1.1,
        ease: "power3.out",
      });
    },
    [strength, innerStrength]
  );

  const handleLeave = useCallback(() => {
    if (!enabledRef.current) return;
    gsap.to([shellRef.current, innerRef.current], {
      x: 0,
      y: 0,
      duration: 1.2,
      ease: "elastic.out(1, 0.4)",
    });
  }, []);

  // Kill any in-flight tweens if the button unmounts mid-animation.
  useEffect(() => {
    const shell = shellRef.current;
    const inner = innerRef.current;
    return () => {
      gsap.killTweensOf([shell, inner]);
    };
  }, []);

  const Tag = (href ? "a" : "button") as "a";

  return (
    <Tag
      ref={shellRef as React.Ref<HTMLAnchorElement>}
      href={href}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      aria-label={ariaLabel}
      data-cursor={cursor}
      className={cn("inline-flex will-change-transform", className)}
    >
      <span ref={innerRef} className="contents-inner inline-flex items-center justify-center w-full h-full">
        {children}
      </span>
    </Tag>
  );
}
