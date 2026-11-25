"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { EASE, gsap, SplitText, useGSAP } from "@/lib/motion/gsap";
import { MQ } from "@/lib/motion/media";

/**
 * Masked typography reveal. Lines rise out of a clipping mask as the element
 * scrolls into view. SplitText re-splits when fonts load or the width
 * changes, so line breaks always match the rendered text, and it labels the
 * element with its full text for screen readers.
 *
 * The server renders plain text; splitting happens only after hydration and
 * only when motion is allowed, so there is no hydration mismatch and no
 * layout shift (masks wrap each line at its natural size).
 */
export function RevealText({
  as: Tag = "h2",
  children,
  className,
  id,
  by = "lines",
  stagger = 0.08,
  delay = 0,
  start = "top 86%",
}: {
  as?: ElementType;
  /** Plain text only, so the split never fights React over child nodes. */
  children: string;
  className?: string;
  id?: string;
  by?: "lines" | "words";
  stagger?: number;
  delay?: number;
  start?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        const el = ref.current;
        if (!el) return;
        const split = SplitText.create(el, {
          type: by === "words" ? "words,lines" : "lines",
          mask: by,
          linesClass: "rt-line",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(by === "words" ? self.words : self.lines, {
              yPercent: 112,
              rotate: by === "words" ? 4 : 0,
              duration: 1.15,
              ease: EASE.cinema,
              stagger,
              delay,
              scrollTrigger: { trigger: el, start, once: true },
            });
          },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [children] },
  );

  return (
    // Keyed on the text so a locale switch remounts instead of patching
    // DOM nodes SplitText has replaced.
    <Tag key={children} ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}

/** Children rise and fade in sequence as their container enters view. */
export function Stagger({
  children,
  className,
  as: Tag = "div",
  selector = ":scope > *",
  y = 36,
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  selector?: string;
  y?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        const el = ref.current;
        if (!el) return;
        const items = el.querySelectorAll(selector);
        gsap.from(items, {
          y,
          autoAlpha: 0,
          duration: 1,
          ease: EASE.cinema,
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 84%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
