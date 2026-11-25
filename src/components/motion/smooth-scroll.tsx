"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { MQ } from "@/lib/motion/media";
import { HEADER_OFFSET, setLenis } from "@/lib/motion/scroll";

/**
 * Smooth scrolling, synchronised with GSAP.
 *
 * Lenis runs on GSAP's ticker, and every Lenis scroll updates ScrollTrigger,
 * so scrubbed timelines, pins and the eased scroll position are computed on
 * the same frame. It is only started for a mouse/trackpad with motion allowed:
 * touch devices keep native momentum scrolling and reduced-motion visitors keep
 * native scrolling. Lenis never blocks scrolling or captures keys, so
 * keyboard scrolling, find-in-page and assistive tech behave as usual.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mql = window.matchMedia(`${MQ.motionOk} and ${MQ.finePointer}`);
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    const stop = () => {
      if (!lenis) return;
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenis = null;
      setLenis(null);
    };

    const start = () => {
      lenis = new Lenis({
        lerp: 0.11,
        smoothWheel: true,
        // Same-page "#id" links glide to their target below the fixed header.
        anchors: { offset: -HEADER_OFFSET },
        autoRaf: false,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      // Lenis interpolates every frame; lag smoothing would make it jump.
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
    };

    const apply = () => {
      stop();
      if (mql.matches) start();
      ScrollTrigger.refresh();
    };

    apply();
    mql.addEventListener("change", apply);
    return () => {
      mql.removeEventListener("change", apply);
      stop();
    };
  }, []);

  // New route, new layout: recompute every trigger once it has painted.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
