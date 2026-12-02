"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/media";

/**
 * Fixed, frosted-glass header that responds to scroll:
 * - at the top of the page it is airy and borderless;
 * - once the page scrolls it tightens, gains a hairline and a soft shadow
 *   (`data-scrolled`, styled with Tailwind `group-data-*` variants);
 * - scrolling down past the hero tucks it away, any upward scroll brings it
 *   straight back.
 * It never hides while a menu is open, while it holds keyboard focus, or for
 * visitors who prefer reduced motion.
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      let hidden = false;

      const setHidden = (next: boolean) => {
        if (next === hidden) return;
        hidden = next;
        gsap.to(el, {
          yPercent: next ? -110 : 0,
          opacity: next ? 0 : 1,
          duration: next ? 0.45 : 0.7,
          ease: next ? "power2.in" : "expo.out",
          overwrite: true,
        });
      };

      const trigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate(self) {
          const y = self.scroll();
          const scrolled = y > 8 ? "true" : "false";
          if (el.dataset.scrolled !== scrolled) el.dataset.scrolled = scrolled;

          const keepOpen =
            prefersReducedMotion() ||
            y < 160 ||
            self.direction < 0 ||
            el.contains(document.activeElement) ||
            el.querySelector('[data-menu-open="true"]') !== null;
          setHidden(!keepOpen);
        },
      });

      const reveal = () => setHidden(false);
      el.addEventListener("focusin", reveal);
      return () => {
        el.removeEventListener("focusin", reveal);
        trigger.kill();
      };
    },
    { scope: ref },
  );

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="group glass fixed inset-x-0 top-0 z-[60] border-b border-transparent transition-[border-color,box-shadow] duration-500 data-[scrolled=true]:border-line data-[scrolled=true]:shadow-[0_18px_40px_-28px_rgba(14,27,29,0.4)]"
    >
      {children}
    </header>
  );
}
