"use client";

import { useRef } from "react";
import { Photo } from "@/components/photo";
import { RevealText, Stagger } from "@/components/motion/reveal-text";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { FULL_MOTION } from "@/lib/motion/media";

const STEP_PHOTOS = ["Kandy lake", "Galle Face Green at sunset, 3:2", "Nine Arch Bridge"];

/**
 * "How it works" as a pinned story. Desktop: the section holds while three
 * chapters play: the step number rolls, the photo cross-fades with a slow
 * push, and each step's copy hands over to the next, with a progress rail per
 * step. Phones, tablets and reduced motion: a normal list of three cards.
 */
export function HowPinned({
  heading,
  steps,
}: {
  heading: string;
  steps: { title: string; body: string }[];
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, () => {
        const n = steps.length;
        const copies = q("[data-how-copy]");
        const photos = q("[data-how-photo]");
        const bars = q("[data-how-bar]");

        gsap.set(copies.slice(1), { autoAlpha: 0, yPercent: 40 });
        gsap.set(photos.slice(1), { autoAlpha: 0 });
        // Visually hide the static list but keep it for screen readers (the
        // animated stage is aria-hidden).
        gsap.set(q("[data-how-static]"), {
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
          whiteSpace: "nowrap",
        });
        gsap.set(q("[data-how-stage]"), { display: "grid" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: q("[data-how-pin]")[0],
            start: "top top",
            end: `+=${n * 70}%`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
          },
        });

        for (let i = 0; i < n; i++) {
          tl.to(bars[i], { scaleX: 1, duration: 1 }, i);
          tl.fromTo(photos[i].querySelector("[data-how-push]"), { scale: 1.18 }, { scale: 1, duration: 1.2 }, i);
          if (i < n - 1) {
            tl.to(copies[i], { autoAlpha: 0, yPercent: -40, duration: 0.3, ease: "power2.in" }, i + 0.8)
              .to(copies[i + 1], { autoAlpha: 1, yPercent: 0, duration: 0.35, ease: "power2.out" }, i + 0.95)
              .to(photos[i + 1], { autoAlpha: 1, duration: 0.35 }, i + 0.85)
              .to(q("[data-how-digits]"), { yPercent: (-100 / n) * (i + 1), duration: 0.35, ease: "power3.inOut" }, i + 0.85);
          }
        }
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [steps.length] },
  );

  return (
    <section ref={root} id="how" aria-labelledby="how-h" data-tone="base" className="pt-[clamp(72px,10vh,120px)]">
      <div data-how-pin className="px-[clamp(14px,3vw,40px)] lg:flex lg:h-[100svh] lg:items-center">
        <div className="mx-auto w-full max-w-[1240px]">
          <RevealText id="how-h" className="max-w-[18ch] text-[clamp(32px,4.6vw,68px)] leading-[1] font-extrabold tracking-[-0.04em]">
            {heading}
          </RevealText>

          {/* Pinned stage (desktop with motion); shown by the timeline. */}
          <div data-how-stage aria-hidden="true" className="mt-10 hidden grid-cols-[1fr_1.1fr] items-stretch gap-[clamp(28px,4vw,64px)]">
            <div className="flex flex-col">
              <div className="flex items-start gap-6">
                <span className="relative block h-[clamp(96px,10vw,160px)] overflow-hidden text-[clamp(96px,10vw,160px)] leading-none font-extrabold tracking-[-0.06em] text-accent tabular-nums">
                  <span data-how-digits className="block">
                    {steps.map((_, i) => (
                      <span key={i} className="block h-[clamp(96px,10vw,160px)]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    ))}
                  </span>
                </span>
              </div>
              <div className="relative mt-6 min-h-[200px] flex-1">
                {steps.map((s, i) => (
                  <div key={s.title} data-how-copy className="absolute inset-x-0 top-0">
                    <h3 className="text-[clamp(26px,2.6vw,40px)] leading-[1.08] font-extrabold tracking-[-0.03em]">{s.title}</h3>
                    <p className="mt-4 max-w-[40ch] text-[17px] leading-[1.6] text-ink/72">{s.body}</p>
                    <span className="sr-only">{i + 1}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {steps.map((s) => (
                  <span key={s.title} className="block h-[3px] overflow-hidden rounded-full bg-line">
                    <span data-how-bar className="block h-full origin-left scale-x-0 bg-accent" />
                  </span>
                ))}
              </div>
            </div>
            <div className="relative h-[min(62svh,560px)] overflow-hidden rounded-[28px] bg-deep2">
              {steps.map((s, i) => (
                <div key={s.title} data-how-photo className="absolute inset-0">
                  <div data-how-push className="absolute inset-0 will-change-transform">
                    <Photo label={STEP_PHOTOS[i % STEP_PHOTOS.length]} sizes="50vw" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Static list: phones, tablets, reduced motion, and screen readers. */}
          <div data-how-static>
          <Stagger as="ol" className="mt-8 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4.5 p-0">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-3 rounded-[20px] border border-line bg-surface p-6.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-base font-extrabold text-accent-ink">
                  {i + 1}
                </span>
                <h3 className="text-xl font-extrabold tracking-[-0.02em]">{s.title}</h3>
                <p className="text-[15px] leading-[1.6] text-ink/72">{s.body}</p>
              </li>
            ))}
          </Stagger>
          </div>
        </div>
      </div>
    </section>
  );
}
