"use client";

import { useRef, type ReactNode } from "react";
import { Photo } from "@/components/photo";
import { EASE, gsap, SplitText, useGSAP } from "@/lib/motion/gsap";
import { FULL_MOTION, MQ } from "@/lib/motion/media";

/**
 * Home hero.
 *
 * Entrance (once, on load): the photo frame opens from a soft inset while the
 * image settles from a slow push-in; the headline rises line by line out of
 * a mask; the word "package" is struck through; the body, quick-start bar
 * and trust line follow; on desktop two postcards drift in from below.
 *
 * Scroll (scrubbed): three parallax depths. The photo sinks slowest, the
 * copy lifts and fades, the postcards travel fastest, and the whole frame
 * recedes slightly as the next section arrives.
 */
export function HeroCinematic({
  kicker,
  lineA,
  strike,
  lineB,
  body,
  scrollLabel,
  search,
  trust,
}: {
  kicker: string;
  lineA: string;
  strike: string;
  lineB: string;
  body: string;
  scrollLabel: string;
  search: ReactNode;
  trust: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  // Keep punctuation that follows the struck word ("package.") on its line.
  const tail = lineB.match(/^[^\s]*/)?.[0] ?? "";
  const rest = lineB.slice(tail.length);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      // Entrance: runs once per mount (not re-run when the layout changes).
      mm.add(MQ.motionOk, () => {
        const entering = q("[data-enter]");
        gsap.set(entering, { autoAlpha: 0 });
        entering.forEach((n) => n.removeAttribute("data-enter"));
        gsap.set(entering, { autoAlpha: 1 });

        const h1 = q("[data-hero-title]")[0] as HTMLElement;
        const split = SplitText.create(h1, { type: "lines", mask: "lines", linesClass: "rt-line" });

        gsap
          .timeline({ defaults: { ease: EASE.cinema } })
          .fromTo(
            q("[data-hero-frame]"),
            { clipPath: "inset(5% 4% 5% 4% round 44px)" },
            { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.8 },
            0,
          )
          .fromTo(q("[data-hero-media]"), { scale: 1.32 }, { scale: 1.08, duration: 2.6 }, 0)
          .from(q("[data-hero-kicker]"), { y: 18, autoAlpha: 0, duration: 1 }, 0.35)
          .from(split.lines, { yPercent: 112, duration: 1.35, stagger: 0.11 }, 0.42)
          .fromTo(h1, { "--strike": 0 }, { "--strike": 1, duration: 0.9, ease: "power2.inOut" }, 1.25)
          .from(q("[data-hero-body]"), { y: 24, autoAlpha: 0, duration: 1.1 }, 0.95)
          .from(q("[data-hero-search]"), { y: 56, autoAlpha: 0, duration: 1.3 }, 1.0)
          .from(q("[data-hero-trust] > li"), { y: 14, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 1.25)
          .from(q("[data-hero-cue]"), { autoAlpha: 0, duration: 1 }, 1.6)
          .from(
            q("[data-postcard-inner]"),
            { y: 160, rotate: (i: number) => (i ? 14 : -12), autoAlpha: 0, duration: 1.6, stagger: 0.14 },
            0.8,
          );

        return () => split.revert();
      });

      // Scroll depth: every motion-friendly layout gets the photo and copy
      // layers; desktop adds the postcards and the receding frame.
      mm.add({ desktop: FULL_MOTION, motion: MQ.motionOk }, (ctx) => {
        const { desktop, motion } = ctx.conditions as { desktop: boolean; motion: boolean };
        if (!motion) return;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        tl.to(q("[data-hero-media]"), { yPercent: 14 }, 0).to(
          q("[data-hero-copy]"),
          { y: -90, autoAlpha: 0.15 },
          0,
        );
        if (desktop) {
          tl.to(q("[data-hero-frame]"), { scale: 0.95, transformOrigin: "50% 0%" }, 0)
            .to(q("[data-postcard='0']"), { y: -220, rotate: -10 }, 0)
            .to(q("[data-postcard='1']"), { y: -340, rotate: 12 }, 0);
        }
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="hero-h" data-tone="base" className="px-[clamp(10px,2vw,28px)] pt-[80px]">
      <div
        data-hero-frame
        className="relative mx-auto flex min-h-[min(88svh,860px)] max-w-[1440px] flex-col justify-end overflow-hidden rounded-[clamp(18px,2vw,28px)] bg-[#16302E]"
      >
        <div data-hero-media className="absolute inset-0 will-change-transform">
          <Photo
            label="Sigiriya from Pidurangala"
            sizes="(min-width: 1440px) 1440px, 100vw"
            className="object-[50%_56%]"
            priority
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,20,22,0.18)_0%,rgba(8,20,22,0)_30%,rgba(8,20,22,0.78)_100%)]" />

        {/* Postcards: the nearest parallax layer, desktop only. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
          <div
            data-postcard="0"
            data-enter
            className="absolute top-[14%] right-[17%] w-[clamp(150px,13vw,210px)]"
          >
            <div data-postcard-inner className="-rotate-6 rounded-[18px] bg-white p-2 pb-8 shadow-[0_40px_60px_-30px_rgba(0,0,0,0.6)]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                <Photo label="Tea picker, hill country" sizes="210px" />
              </div>
            </div>
          </div>
          <div
            data-postcard="1"
            data-enter
            className="absolute top-[36%] right-[5%] w-[clamp(170px,15vw,240px)]"
          >
            <div data-postcard-inner className="rotate-[7deg] rounded-[18px] bg-white p-2 pb-8 shadow-[0_40px_60px_-30px_rgba(0,0,0,0.6)]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                <Photo label="Leopard, Yala" sizes="240px" />
              </div>
            </div>
          </div>
        </div>

        <div
          data-hero-copy
          className="relative max-w-[980px] px-[clamp(22px,5vw,72px)] pt-[clamp(24px,5vw,64px)] pb-[clamp(104px,14vh,140px)] text-white"
        >
          <p
            data-hero-kicker
            data-enter
            className="inline-flex items-center gap-2 rounded-full bg-white/14 px-3.5 py-2 text-[13px] font-semibold backdrop-blur-md"
          >
            <span className="h-[7px] w-[7px] flex-none rounded-full bg-[#F2B33D]" />
            {kicker}
          </p>
          <h1
            id="hero-h"
            data-hero-title
            data-enter
            style={{ "--strike": 1 } as React.CSSProperties}
            className="mt-5 text-[clamp(44px,7.4vw,112px)] leading-[0.96] font-extrabold tracking-[-0.045em] text-balance"
          >
            {lineA}{" "}
            <span className="whitespace-nowrap">
            <span className="relative inline-block text-white/60 after:absolute after:top-[54%] after:-right-[0.04em] after:-left-[0.04em] after:h-[0.07em] after:origin-left after:scale-x-[var(--strike)] after:rounded-full after:bg-[#F2B33D] after:content-['']">
              {strike}
            </span>
            {tail}
            </span>
            {rest}
          </h1>
          <p
            data-hero-body
            data-enter
            className="mt-6 max-w-[56ch] text-[clamp(16px,1.25vw,18px)] leading-[1.6] text-pretty text-white/88"
          >
            {body}
          </p>
        </div>

        <div
          data-hero-cue
          data-enter
          aria-hidden="true"
          className="absolute right-[clamp(22px,4vw,56px)] bottom-[clamp(100px,13vh,132px)] hidden items-center gap-3 text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase lg:flex"
        >
          {scrollLabel}
          <span className="relative block h-12 w-px overflow-hidden bg-white/25">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.2s_cubic-bezier(.6,0,.2,1)_infinite] bg-white motion-reduce:animate-none" />
          </span>
        </div>
      </div>

      <div data-hero-search data-enter className="relative z-[2] mx-auto -mt-[68px] max-w-[1120px] px-[clamp(12px,3vw,32px)]">
        {search}
      </div>

      <ul
        data-hero-trust
        data-enter
        className="mx-auto mt-5.5 flex max-w-[1120px] list-none flex-wrap justify-center gap-x-7.5 gap-y-2.5 px-[clamp(12px,3vw,32px)] text-sm text-ink/72"
      >
        {trust}
      </ul>
    </section>
  );
}
