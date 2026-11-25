"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

/**
 * Global motion setup: GSAP-synced smooth scrolling, plus Motion's config so
 * component-level animations (menus) honour the OS reduced-motion setting.
 */
export function MotionProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      {children}
    </MotionConfig>
  );
}
