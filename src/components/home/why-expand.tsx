"use client";

import { useRef } from "react";
import { Photo } from "@/components/photo";
import { Stagger } from "@/components/motion/reveal-text";
import { EASE, gsap, SplitText, useGSAP } from "@/lib/motion/gsap";
import { FULL_MOTION, LIGHT_MOTION } from "@/lib/motion/media";

/**
 * "Why us" with scroll-controlled image expansion.
 *
 * Desktop: the stage pins; the jeep-track photo opens from a framed window
 * to the full viewport while the image eases out of a push-in, then the
 * headline rises over it and the caption settles. Scroll position is the
 * only clock: scrolling back closes the window again.
 * Phones and tablets: a framed photo with a gentle reveal.
 */
export function WhyExpand({
  heading,
  body,
  caption,
  points,
}: {
  heading: string;
  body: string;
  caption: string;
  points: { title: string; body: string; key: string }[];
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, () => {
        const title = q("[data-why-title]")[0] as HTMLElement;
        const split = SplitText.create(title, { type: "lines", mask: "lines", linesClass: "rt-line" });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: q("[data-why-stage]")[0],
            start: "top top",
            end: "+=170%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });
        tl.fromTo(
          q("[data-why-window]"),
          { clipPath: "inset(16% 31% 16% 31% round 28px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1, ease: EASE.inOut },
          0,
        )
          .fromTo(q("[data-why-photo]"), { scale: 1.35 }, { scale: 1, duration: 1.1 }, 0)
          .fromTo(q("[data-why-shade]"), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.55)
          .from(split.lines, { yPercent: 115, duration: 0.45, stagger: 0.08, ease: EASE.out }, 0.75)
          .from(q("[data-why-copy]"), { y: 30, autoAlpha: 0, duration: 0.35, ease: EASE.out }, 0.95)
          .to(q("[data-why-intro]"), { autoAlpha: 0, y: -30, duration: 0.25 }, 0.15)
          .to({}, { duration: 0.3 });
        return () => split.revert();
      });

      mm.add(LIGHT_MOTION, () => {
        gsap.fromTo(
          q("[data-why-window]"),
          { clipPath: "inset(8% 8% 8% 8% round 24px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            ease: "none",
            scrollTrigger: { trigger: q("[data-why-stage]")[0], start: "top 85%", end: "top 25%", scrub: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="why" aria-labelledby="why-h" data-tone="alt" className="pt-[clamp(72px,10vh,120px)]">
      <div data-why-stage className="relative px-[clamp(14px,3vw,40px)] lg:h-[100svh] lg:px-0">
        {/* Shown before the window opens, desktop only. */}
        <p
          data-why-intro
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[9%] hidden text-center text-[13px] font-bold tracking-[0.24em] text-ink/58 uppercase lg:block"
        >
          {caption}
        </p>
        <div
          data-why-window
          className="relative h-[min(78svh,640px)] overflow-hidden rounded-[24px] lg:absolute lg:inset-0 lg:h-auto lg:rounded-none"
        >
          <div data-why-photo className="absolute inset-0 will-change-transform">
            <Photo label="Blue train window, hill country, 4:5" sizes="100vw" />
          </div>
          <div
            data-why-shade
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,20,22,0.05)_20%,rgba(8,20,22,0.8)_100%)]"
          />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1400px] px-[clamp(22px,5vw,72px)] pb-[clamp(28px,7vh,80px)] text-white">
            <h2
              id="why-h"
              data-why-title
              className="max-w-[16ch] text-[clamp(36px,6vw,96px)] leading-[0.98] font-extrabold tracking-[-0.045em]"
            >
              {heading}
            </h2>
            <div data-why-copy className="mt-5 flex flex-wrap items-end justify-between gap-4">
              <p className="max-w-[52ch] text-[clamp(15px,1.2vw,18px)] leading-[1.6] text-white/86">{body}</p>
              <p className="text-[13px] font-semibold text-white/70">{caption}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-[clamp(14px,3vw,40px)] pt-[clamp(48px,8vh,96px)]">
        <Stagger className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-8 gap-y-8">
          {points.map((p) => (
            <div key={p.key} className="border-t-2 border-accent pt-5">
              <p className="text-xs font-bold tracking-[0.14em] text-accent">{p.key}</p>
              <h3 className="mt-3 text-[19px] leading-[1.25] font-extrabold tracking-[-0.015em]">{p.title}</h3>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-ink/72">{p.body}</p>
            </div>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
