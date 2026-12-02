"use client";

import { useRef } from "react";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/photo";
import { RevealText } from "@/components/motion/reveal-text";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { FULL_MOTION } from "@/lib/motion/media";
import { getLenis } from "@/lib/motion/scroll";
import type { DestListItem } from "@/lib/site-data";

/**
 * Horizontal destination gallery.
 *
 * Desktop with motion: the section pins and vertical scroll drives the rail
 * sideways (the page still scrolls normally; nothing is intercepted). Each
 * photo pans inside its frame against the rail's movement, and a progress
 * line tracks the journey. Tabbing to a card scrolls the page to the point
 * where that card is in view, so keyboard users never focus something
 * off-screen.
 *
 * Phones, tablets and reduced motion: the same rail is a native
 * swipe/scroll-snap row.
 */
export function DestinationRail({
  dests,
  kicker,
  heading,
  exploreAll,
}: {
  dests: DestListItem[];
  kicker: string;
  heading: string;
  exploreAll: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, () => {
        const viewport = q("[data-rail-viewport]")[0] as HTMLElement;
        const track = q("[data-rail-track]")[0] as HTMLElement;
        gsap.set(viewport, { overflow: "visible", scrollSnapType: "none" });

        const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${distance() * 1.3}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        gsap.fromTo(
          q("[data-rail-progress]"),
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance() * 1.3}`, scrub: true, invalidateOnRefresh: true } },
        );

        // Photos pan within their frames as the rail moves (counter-motion).
        q("[data-rail-photo]").forEach((photo) => {
          gsap.fromTo(
            photo,
            { xPercent: -8 },
            {
              xPercent: 8,
              ease: "none",
              scrollTrigger: {
                trigger: photo.parentElement,
                containerAnimation: slide,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            },
          );
        });

        // Keyboard: bring a focused card into view.
        const onFocus = (e: FocusEvent) => {
          const card = (e.target as HTMLElement).closest<HTMLElement>("[data-rail-card]");
          const st = slide.scrollTrigger;
          if (!card || !st) return;
          const d = distance();
          const want = Math.min(d, Math.max(0, card.offsetLeft - 32));
          const y = st.start + (d ? (want / d) * (st.end - st.start) : 0);
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(y, { immediate: true });
          else window.scrollTo({ top: y });
        };
        track.addEventListener("focusin", onFocus);
        return () => track.removeEventListener("focusin", onFocus);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="destinations"
      aria-labelledby="dest-h"
      data-tone="base"
      className="flex flex-col justify-center overflow-hidden pt-[clamp(72px,10vh,120px)] lg:min-h-[100svh] lg:pt-[96px] lg:pb-10"
    >
      <div className="mx-auto w-full max-w-[1400px] px-[clamp(14px,3vw,40px)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-accent">{kicker}</p>
            <RevealText id="dest-h" className="mt-2 max-w-[18ch] text-[clamp(32px,4.6vw,68px)] leading-[1] font-extrabold tracking-[-0.04em]">
              {heading}
            </RevealText>
          </div>
          <Link href="/tours" className="flex min-h-11 items-center text-[15px] font-bold">
            {exploreAll}
          </Link>
        </div>
        <div aria-hidden="true" className="mt-6 hidden h-px w-full bg-line lg:block">
          <div data-rail-progress className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>

      <div
        data-rail-viewport
        className="mt-8 snap-x snap-mandatory overflow-x-auto pb-3 [scrollbar-width:thin] lg:mt-10"
      >
        <ul
          data-rail-track
          className="flex w-max list-none gap-[clamp(14px,1.6vw,24px)] px-[clamp(14px,3vw,40px)] will-change-transform lg:pl-[max(clamp(14px,3vw,40px),calc((100vw-1400px)/2+40px))]"
        >
          {dests.map((d, i) => (
            <li key={d.slug} data-rail-card className="snap-start">
              <Link
                href={d.href}
                className="group flex w-[min(78vw,340px)] flex-col gap-4 text-ink outline-offset-4 hover:text-ink lg:w-[clamp(340px,30vw,500px)]"
              >
                <span className="relative block aspect-[4/5] overflow-hidden rounded-[clamp(18px,1.6vw,26px)] bg-deep2 lg:aspect-auto lg:h-[min(58svh,600px)]">
                  <span data-rail-photo className="absolute inset-y-0 -right-[10%] -left-[10%] block">
                    <span className="absolute inset-0 block transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]">
                      <Photo label={d.photo} sizes="(min-width: 1024px) 36vw, 80vw" />
                    </span>
                  </span>
                  <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,20,22,0)_45%,rgba(8,20,22,0.7)_100%)]" />
                  <span className="absolute top-4 left-4 rounded-lg bg-white/92 px-2.5 py-1.5 text-xs font-bold text-[#0E1B1D]">
                    {d.region}
                  </span>
                  <span className="absolute right-5 bottom-4 text-[clamp(44px,4vw,72px)] leading-none font-extrabold tracking-[-0.05em] text-white/90 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="absolute bottom-5 left-5 flex items-center gap-2 text-sm font-bold text-white opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {d.stayKey}: {d.stay} <span aria-hidden="true">→</span>
                  </span>
                </span>
                <span className="flex flex-col gap-1.5 px-1">
                  <span className="text-[clamp(20px,1.7vw,26px)] font-extrabold tracking-[-0.025em]">{d.short}</span>
                  <span className="max-w-[44ch] text-[15px] leading-normal text-ink/70">{d.tagline}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
