"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

/**
 * One place that registers GSAP plugins. Every animated component imports
 * gsap from here, so plugins are registered exactly once and only in the
 * browser (this module is client-only).
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  // Mobile URL bars resize the viewport while scrolling; don't refresh for it.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Shared easing curves, so every sequence moves with the same character. */
export const EASE = {
  /** Long, settled deceleration for cinematic entrances. */
  cinema: "expo.out",
  /** Default UI movement. */
  out: "power3.out",
  /** Symmetric movement for scrubbed timelines (scroll is the clock). */
  scrub: "none",
  inOut: "power2.inOut",
} as const;
