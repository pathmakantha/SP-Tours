"use client";

import { useRef } from "react";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { Photo } from "@/components/photo";
import { Magnetic } from "@/components/motion/magnetic";
import { RevealText } from "@/components/motion/reveal-text";
import { scrollToPlanner, useDraft } from "@/components/draft-context";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { FULL_MOTION } from "@/lib/motion/media";
import { INTERESTS, PACES, REGIONS, STARTERS } from "@/lib/site-data";
import { regionWeights } from "@/lib/smart-match";
import { starterPhoto } from "@/lib/starter-photos";
import { daysLabel, type SiteStrings } from "@/lib/trip-planner";
import type { Locale } from "@/i18n/routing";
import type { Starter } from "@/lib/types";

/** Shapes given a full card in the stack; the rest are quick picks below. */
const FEATURED = ["mix5", "wild7", "classic10", "honeymoon12"];
const STICKY_TOP = 92;
const STEP = 18;

/**
 * Stacked trip-shape cards. On desktop each card sticks under the header a
 * little lower than the last, and as the next card slides over it the card
 * underneath recedes (scales back and dims), like a deck being dealt.
 * Sticky positioning does the stacking natively; GSAP only scrubs the
 * recede, so scrolling is never taken over. Phones get a plain list.
 */
export function StarterStack() {
  const t = useTranslations("site");
  const tm = useTranslations("motion");
  const locale = useLocale() as Locale;
  const T = (useMessages() as unknown as { site: SiteStrings }).site;
  const { applyStarter } = useDraft();
  const root = useRef<HTMLElement>(null);

  const featured = FEATURED.map((id) => STARTERS.find((s) => s.id === id)).filter(
    (s): s is Starter => s !== undefined,
  );
  const others = STARTERS.filter((s) => !FEATURED.includes(s.id));

  const use = (st: Starter) => {
    applyStarter(st);
    setTimeout(scrollToPlanner, 40);
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(FULL_MOTION, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", el);
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const depth = cards.length - 1 - i;
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                end: `top ${STICKY_TOP + STEP * (i + 1)}px`,
                scrub: true,
              },
            })
            .to(card.querySelector("[data-stack-inner]"), { scale: 1 - 0.035 * Math.min(depth, 3), transformOrigin: "50% 0%" }, 0)
            .to(card.querySelector("[data-stack-shade]"), { opacity: 0.28 }, 0)
            .to(card.querySelector("[data-stack-photo]"), { scale: 1.12 }, 0);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="itineraries"
      aria-labelledby="itin-h"
      data-tone="base"
      className="px-[clamp(14px,3vw,40px)] pt-[clamp(72px,10vh,120px)] pb-[clamp(72px,10vh,120px)]"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sm font-bold text-accent">{t("startersK")}</p>
            <RevealText id="itin-h" className="mt-2 max-w-[16ch] text-[clamp(32px,4.6vw,68px)] leading-[1] font-extrabold tracking-[-0.04em]">
              {t("startersH")}
            </RevealText>
          </div>
          <p className="max-w-[46ch] text-base leading-[1.6] text-ink/72 lg:justify-self-end">{t("startersB")}</p>
        </div>

        <ol className="mt-10 flex list-none flex-col gap-5 p-0 lg:gap-[12vh]">
          {featured.map((st, i) => {
            const w = regionWeights(st.interests);
            const regions = Object.keys(w).filter((r) => w[r] > 0).sort((a, b) => w[b] - w[a]);
            const pace = PACES.find((p) => p.id === st.pace) ?? PACES[1];
            return (
              <li
                key={st.id}
                data-stack-card
                className="lg:sticky"
                style={{ top: STICKY_TOP + STEP * i }}
              >
                <article
                  data-stack-inner
                  className="relative grid overflow-hidden rounded-[clamp(20px,2vw,32px)] border border-line bg-surface shadow-[0_40px_80px_-56px_var(--shadow)] will-change-transform md:grid-cols-[1.05fr_1fr] lg:h-[min(68svh,600px)]"
                >
                  <div className="relative min-h-[240px] overflow-hidden md:min-h-0">
                    <div data-stack-photo className="absolute inset-0">
                      <Photo label={starterPhoto(st.id)} sizes="(min-width: 768px) 50vw, 100vw" />
                    </div>
                    <span className="absolute top-5 left-5 rounded-full bg-white/92 px-3 py-1.5 text-[13px] font-bold text-[#0E1B1D]">
                      {daysLabel(st.days, locale, T)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-4 p-[clamp(22px,3vw,44px)]">
                    <div className="flex items-center justify-between text-[13px] font-semibold text-ink/58">
                      <span className="tabular-nums">
                        {String(i + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}
                      </span>
                      <span>{pace.label[locale]}</span>
                    </div>
                    <h3 className="text-[clamp(28px,3.2vw,48px)] leading-[1.02] font-extrabold tracking-[-0.035em]">
                      {st.name[locale]}
                    </h3>
                    <p className="max-w-[42ch] text-[16px] leading-[1.6] text-ink/72">{st.blurb[locale]}</p>

                    <div>
                      <p className="text-xs font-bold tracking-[0.12em] text-ink/50 uppercase">{tm("route")}</p>
                      <ol className="mt-2.5 flex list-none flex-wrap items-center gap-2 p-0">
                        {regions.map((r, k) => (
                          <li key={r} className="flex items-center gap-2 text-[14px] font-semibold">
                            {k > 0 && <span aria-hidden="true" className="h-px w-4 bg-line-2" />}
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: REGIONS[r].tint }} aria-hidden="true" />
                            {REGIONS[r].label[locale]}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <ul className="flex list-none flex-wrap gap-1.5 p-0">
                      {st.interests.map((id) => (
                        <li key={id} className="rounded-full border border-line-2 px-2.5 py-1.25 text-[12.5px] font-semibold text-ink/72">
                          {INTERESTS.find((x) => x.id === id)?.label[locale]}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-2">
                      <Magnetic strength={0.2}>
                        <button
                          type="button"
                          onClick={() => use(st)}
                          className="min-h-12 cursor-pointer rounded-full bg-accent px-6 text-[15px] font-bold text-accent-ink transition-[filter] hover:brightness-110"
                        >
                          {t("startersUse")}
                        </button>
                      </Magnetic>
                    </div>
                  </div>
                  <div data-stack-shade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0E1B1D] opacity-0" />
                </article>
              </li>
            );
          })}
        </ol>

        <div className="mt-12 lg:mt-[14vh]">
          <p className="text-sm font-bold text-ink/58">{tm("moreShapes")}</p>
          <ul className="mt-4 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3 p-0">
            {others.map((st) => (
              <li key={st.id}>
                <button
                  type="button"
                  onClick={() => use(st)}
                  className="group flex h-full w-full cursor-pointer flex-col gap-1 rounded-2xl border border-line bg-surface p-4.5 text-left transition-[border-color,transform] duration-500 hover:-translate-y-0.5 hover:border-accent"
                >
                  <span className="text-[13px] font-bold text-accent">{daysLabel(st.days, locale, T)}</span>
                  <span className="text-[17px] font-extrabold tracking-[-0.015em]">{st.name[locale]}</span>
                  <span className="text-[13.5px] leading-snug text-ink/66">{st.blurb[locale]}</span>
                  <span className="mt-1.5 text-[13px] font-bold text-ink/72 transition-transform duration-300 group-hover:translate-x-1">
                    {t("startersUse")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
