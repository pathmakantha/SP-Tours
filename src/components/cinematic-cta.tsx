"use client";

import { useRef } from "react";
import { Photo } from "@/components/photo";
import { Magnetic } from "@/components/motion/magnetic";
import { EASE, gsap, SplitText, useGSAP } from "@/lib/motion/gsap";
import { MQ } from "@/lib/motion/media";

/**
 * Closing call to action. As it scrolls in, a circular window opens from the
 * centre onto Galle's ramparts at sunset under a teal wash, the headline
 * rises word by word, and the buttons settle (magnetic for a mouse).
 * With reduced motion it is simply there.
 */
export function CinematicCta({
  heading,
  reply,
  waHref,
  waLabel,
  phoneHref,
  phoneLabel,
}: {
  heading: string;
  reply: string;
  waHref: string;
  waLabel: string;
  phoneHref: string;
  phoneLabel: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        const title = q("[data-cta-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "words,lines", mask: "words" });

        gsap.fromTo(
          q("[data-cta-window]"),
          { clipPath: "circle(14% at 50% 62%)" },
          {
            clipPath: "circle(120% at 50% 62%)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 18%", scrub: 0.6 },
          },
        );
        gsap.fromTo(
          q("[data-cta-photo]"),
          { scale: 1.3 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } },
        );
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top 45%", once: true } })
          .from(split.words, { yPercent: 110, rotate: 3, duration: 1.1, stagger: 0.05, ease: EASE.cinema })
          .from(q("[data-cta-fade]"), { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: EASE.cinema }, 0.4);
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby="cta-h"
      className="px-[clamp(10px,2vw,28px)] pt-[clamp(72px,10vh,120px)] pb-[clamp(10px,2vw,28px)]"
    >
      <div
        data-cta-window
        className="relative mx-auto flex min-h-[min(76svh,680px)] max-w-[1440px] items-end overflow-hidden rounded-[clamp(18px,2vw,28px)] bg-[#0B6E69]"
      >
        <div data-cta-photo className="absolute inset-0 will-change-transform">
          <Photo label="Galle rampart sunset" sizes="100vw" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,110,105,0.12)_0%,rgba(8,40,38,0.78)_100%)]" />
        <div className="relative flex w-full flex-wrap items-end justify-between gap-8 p-[clamp(28px,5vw,72px)] text-white">
          <div>
            <h2
              id="cta-h"
              data-cta-title
              className="max-w-[14ch] text-[clamp(40px,6.4vw,104px)] leading-[0.96] font-extrabold tracking-[-0.045em]"
            >
              {heading}
            </h2>
            <p data-cta-fade className="mt-5 text-base text-white/86">
              {reply}
            </p>
          </div>
          <div data-cta-fade className="flex flex-wrap gap-3">
            <Magnetic strength={0.35}>
              <a
                href={waHref}
                target="_blank"
                rel="noopener"
                className="flex min-h-[60px] items-center gap-2.5 rounded-full bg-white px-7 text-base font-bold text-[#0B6E69] transition-colors hover:text-[#0E1B1D]"
              >
                <span className="h-[9px] w-[9px] flex-none rounded-full bg-[#1E7A48]" aria-hidden="true" />
                {waLabel}
              </a>
            </Magnetic>
            <Magnetic strength={0.25}>
              <a
                href={phoneHref}
                className="flex min-h-[60px] items-center rounded-full border-[1.5px] border-white/60 px-6 text-base font-bold text-white transition-colors hover:border-white hover:text-white"
              >
                {phoneLabel}
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
