"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { MQ } from "@/lib/motion/media";

/**
 * One parallax layer. `speed` is the share of the layer's own height it
 * travels while it crosses the viewport: positive drifts down (feels
 * further away), negative drifts up (feels closer). Stack several with
 * different speeds for depth. Transform-only, scrubbed to scroll.
 */
export function Parallax({
  children,
  speed = 0.15,
  className,
  scale,
}: {
  children?: ReactNode;
  speed?: number;
  className?: string;
  /** Optional scale applied at the start, easing to 1 by the end. */
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        const el = ref.current;
        if (!el) return;
        gsap.fromTo(
          el,
          { yPercent: -speed * 50, scale: scale ?? 1 },
          {
            yPercent: speed * 50,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}
