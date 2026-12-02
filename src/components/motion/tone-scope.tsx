"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/media";

/** Section tones, mapped to theme variables so dark mode follows along. */
const TONE_VARS = {
  base: "--bg",
  alt: "--bg-alt",
  soft: "--accent-soft",
} as const;

export type Tone = keyof typeof TONE_VARS;

/**
 * Seamless section-to-section transitions. Sections inside declare a tone
 * with `data-tone`; as each one reaches the middle of the viewport, the page
 * background eases to its colour. Sections themselves stay transparent, so
 * there are no hard bands between them, just one continuous ground that
 * shifts with the story.
 */
export function ToneScope({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const colorOf = (tone: Tone) =>
        getComputedStyle(document.documentElement)
          .getPropertyValue(TONE_VARS[tone])
          .trim() || "transparent";

      const go = (tone: Tone) =>
        gsap.to(root, {
          backgroundColor: colorOf(tone),
          duration: prefersReducedMotion() ? 0 : 0.9,
          ease: "power2.out",
          overwrite: true,
        });

      const sections = root.querySelectorAll<HTMLElement>("[data-tone]");
      sections.forEach((section) => {
        const tone = (section.dataset.tone as Tone) || "base";
        ScrollTrigger.create({
          trigger: section,
          start: "top 55%",
          end: "bottom 55%",
          onEnter: () => go(tone),
          onEnterBack: () => go(tone),
        });
      });

      // Theme switches change the variables: re-apply the current tone. Lenis
      // also toggles classes on <html> while scrolling, so only react when
      // the theme class itself changes.
      const html = document.documentElement;
      let wasDark = html.classList.contains("dark");
      const observer = new MutationObserver(() => {
        const isDark = html.classList.contains("dark");
        if (isDark === wasDark) return;
        wasDark = isDark;
        const active = Array.from(sections).find((s) => {
          const r = s.getBoundingClientRect();
          return r.top <= window.innerHeight * 0.55 && r.bottom >= window.innerHeight * 0.55;
        });
        gsap.set(root, { backgroundColor: colorOf((active?.dataset.tone as Tone) || "base") });
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => observer.disconnect();
    },
    { scope: ref },
  );

  return (
    <main ref={ref} id={id} className={className}>
      {children}
    </main>
  );
}
