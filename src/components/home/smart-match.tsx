"use client";

import { useMemo, useRef } from "react";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/magnetic";
import { RevealText } from "@/components/motion/reveal-text";
import { scrollToPlanner, useDraft } from "@/components/draft-context";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { FULL_MOTION } from "@/lib/motion/media";
import { SHAPE_PRICES } from "@/lib/config";
import { INTERESTS, PACES, REGIONS, ROUTE } from "@/lib/site-data";
import { matchGuides, matchShapes, regionWeights, type MatchPrefs } from "@/lib/smart-match";
import { buildPlan, DEFAULT_DRAFT, daysLabel, type SiteStrings } from "@/lib/trip-planner";
import { localeLabels, type Locale } from "@/i18n/routing";

/** The example traveller the demo walks through. */
const DEMO: MatchPrefs = {
  days: 7,
  interests: ["hills", "adventure", "culture"],
  pace: "balanced",
  group: 2,
};

const STEPS = 5;

/** Position of `el`'s centre inside `ancestor`, ignoring CSS transforms. */
function centreWithin(el: HTMLElement, ancestor: HTMLElement, fx = 0.5, fy = 0.5) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x: x + el.offsetWidth * fx, y: y + el.offsetHeight * fy };
}

function Ring({ score }: { score: number }) {
  return (
    <span className="relative flex h-14 w-14 flex-none items-center justify-center">
      <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="none" stroke="var(--line)" strokeWidth="3" />
        <circle
          data-sm-ring={score}
          cx="20"
          cy="20"
          r="17"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - score}
        />
      </svg>
      <span className="text-[14px] font-extrabold tabular-nums">
        <span data-sm-count={score}>{score}</span>
        <span className="text-[10px]">%</span>
      </span>
    </span>
  );
}

/**
 * Smart Match: a pinned, scroll-driven product demonstration.
 *
 * As the visitor scrolls, an example traveller fills in their answers, the
 * answers are weighed region by region, matching driver-guides and trip
 * shapes line up with their scores, driving time and quote, and the best
 * shape is selected. Every number on screen is computed by the same engine
 * as the trip planner (interest → region weights, buildPlan), so this is the
 * product, not an illustration of it. The "open in planner" button really
 * loads the selected shape.
 *
 * Desktop with motion: pinned and scrubbed, scrolling back rewinds it.
 * Everywhere else: the finished state, laid out as a readable sequence.
 */
export function SmartMatch() {
  const t = useTranslations("site");
  const tm = useTranslations("motion");
  const locale = useLocale() as Locale;
  const T = (useMessages() as unknown as { site: SiteStrings }).site;
  const { applyStarter } = useDraft();
  const root = useRef<HTMLElement>(null);

  const data = useMemo(() => {
    const weights = regionWeights(DEMO.interests);
    const max = Math.max(...Object.values(weights), 1);
    const plan = buildPlan({ ...DEFAULT_DRAFT, ...DEMO }, locale, T);
    const shapes = matchShapes(DEMO, 3).map((m) => ({
      ...m,
      drive: buildPlan(
        { ...DEFAULT_DRAFT, days: m.starter.days, interests: m.starter.interests, pace: m.starter.pace },
        locale,
        T,
      ).drive,
    }));
    return { weights, max, route: plan.order, shapes, guides: matchGuides(DEMO, 2) };
  }, [locale, T]);

  const best = data.shapes[0];
  const paceIndex = Math.max(0, PACES.findIndex((p) => p.id === DEMO.pace));
  const interestNames = DEMO.interests
    .map((id) => INTERESTS.find((i) => i.id === id)?.label[locale])
    .filter(Boolean)
    .join(", ");
  const statuses = [
    tm("smStatus1"),
    tm("smStatus2"),
    tm("smStatus3", { count: data.shapes.length + data.guides.length }),
    tm("smStatus4"),
  ];

  const openBest = () => {
    applyStarter(best.starter);
    setTimeout(scrollToPlanner, 40);
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(FULL_MOTION, () => {
        const body = q("[data-sm-body]")[0] as HTMLElement;
        const cursor = q("[data-sm-cursor]")[0] as HTMLElement;
        const one = (sel: string) => q(sel)[0] as HTMLElement;
        el.dataset.smMode = "scrub";

        // Counters start from their rewound values; the count tweens below
        // write the text as the timeline scrubs in either direction.
        const counters: [HTMLElement, string][] = [
          [one("[data-sm-days]"), "0"],
          [one("[data-sm-group]"), "1"],
          ...q("[data-sm-weight], [data-sm-count]").map((n) => [n as HTMLElement, "0"] as [HTMLElement, string]),
        ];
        const finals = counters.map(([n]) => n.textContent ?? "");
        counters.forEach(([n, v]) => {
          n.textContent = v;
        });

        const at = (sel: string, fx?: number, fy?: number) => () => centreWithin(one(sel), body, fx, fy);
        const moveTo = (sel: string, fx?: number, fy?: number) => ({
          x: () => at(sel, fx, fy)().x,
          y: () => at(sel, fx, fy)().y,
          duration: 0.45,
          ease: "power2.inOut",
        });
        const count = (target: HTMLElement, to: number, from = 0) => {
          const proxy = { v: from };
          return gsap.fromTo(
            proxy,
            { v: from },
            { v: to, duration: 0.6, ease: "power1.out", onUpdate: () => { target.textContent = String(Math.round(proxy.v)); } },
          );
        };

        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: one("[data-sm-pin]"),
            start: "top top",
            end: "+=420%",
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        const stepAt = (i: number, time: number) => {
          tl.to(q("[data-sm-step]"), { opacity: (k: number) => (k === i ? 1 : 0.32), duration: 0.3 }, time);
          tl.to(one("[data-sm-rail]"), { scaleY: (i + 1) / STEPS, duration: 0.3 }, time);
          const status = [0, 1, 2, 2, 3][i];
          tl.to(q("[data-sm-status]"), { autoAlpha: (k: number) => (k === status ? 1 : 0), duration: 0.2 }, time);
        };

        // Initial (rewound) state.
        tl.set(q("[data-sm-step]"), { opacity: 0.32 }, 0)
          .set(one("[data-sm-rail]"), { scaleY: 0 }, 0)
          .set(q("[data-sm-status]"), { autoAlpha: 0 }, 0)
          .set(q("[data-sm-pane='b'], [data-sm-pane='c']"), { autoAlpha: 0, y: 40 }, 0)
          .set(q("[data-sm-chip-on]"), { opacity: 0 }, 0)
          .set(one("[data-sm-pace-pill]"), { xPercent: -100 * paceIndex }, 0)
          .set(one("[data-sm-daybar]"), { scaleX: 0 }, 0)
          .set(one("[data-sm-note]"), { width: 0 }, 0)
          .set(q("[data-sm-bar]"), { scaleX: 0 }, 0)
          .set(one("[data-sm-routeline]"), { scaleX: 0 }, 0)
          .set(q("[data-sm-routedot]"), { scale: 0 }, 0)
          .set(q("[data-sm-card]"), { autoAlpha: 0, y: 26 }, 0)
          .set(q("[data-sm-ring]"), { strokeDashoffset: 100 }, 0)
          .set(q("[data-sm-badge]"), { scale: 0, autoAlpha: 0 }, 0)
          .set(q("[data-sm-detail]"), { autoAlpha: 0 }, 0)
          .set(q("[data-sm-selected]"), { autoAlpha: 0, scale: 0.6 }, 0)
          .set(one("[data-sm-best]"), { borderColor: "var(--line)" }, 0)
          .set(q("[data-sm-other]"), { opacity: 1 }, 0)
          .set(one("[data-sm-cta]"), { scale: 1 }, 0)
          .set(cursor, { autoAlpha: 0, x: () => body.clientWidth * 0.8, y: () => body.clientHeight * 0.9 }, 0)
          .fromTo(one("[data-sm-window]"), { y: 60, scale: 0.94 }, { y: 0, scale: 1, duration: 0.6 }, 0);

        // 1 · The traveller answers.
        stepAt(0, 0.2);
        tl.to(cursor, { autoAlpha: 1, duration: 0.2 }, 0.3)
          .to(cursor, moveTo("[data-sm-days-plus]"), 0.4)
          .add(count(one("[data-sm-days]"), DEMO.days), 0.8)
          .to(one("[data-sm-daybar]"), { scaleX: DEMO.days / 21, duration: 0.6 }, 0.8);
        DEMO.interests.forEach((id, k) => {
          const time = 1.5 + k * 0.45;
          tl.to(cursor, moveTo(`[data-sm-chip='${id}']`), time).to(
            one(`[data-sm-chip='${id}'] [data-sm-chip-on]`),
            { opacity: 1, duration: 0.15 },
            time + 0.4,
          );
        });
        tl.to(cursor, moveTo(`[data-sm-pace='${DEMO.pace}']`), 2.95)
          .to(one("[data-sm-pace-pill]"), { xPercent: 0, duration: 0.35, ease: "power3.inOut" }, 3.3)
          .to(cursor, moveTo("[data-sm-group-plus]"), 3.5)
          .add(count(one("[data-sm-group]"), DEMO.group, 1), 3.9)
          .to(cursor, moveTo("[data-sm-note]", 0.1), 4.0)
          .to(one("[data-sm-note]"), { width: () => one("[data-sm-note]").scrollWidth, duration: 0.7, ease: "steps(34)" }, 4.35);

        // 2 · The answers are weighed, region by region.
        stepAt(1, 5.1);
        tl.to(cursor, { autoAlpha: 0, duration: 0.2 }, 5.1)
          .to(one("[data-sm-pane='a']"), { autoAlpha: 0, y: -40, duration: 0.4, ease: "power2.in" }, 5.1)
          .to(one("[data-sm-pane='b']"), { autoAlpha: 1, y: 0, duration: 0.45 }, 5.4)
          .to(q("[data-sm-bar]"), { scaleX: 1, duration: 0.7, stagger: 0.12 }, 5.7);
        q("[data-sm-weight]").forEach((n, k) => {
          tl.add(count(n as HTMLElement, Number((n as HTMLElement).dataset.smWeight)), 5.7 + k * 0.12);
        });
        tl.to(q("[data-sm-routedot]"), { scale: 1, duration: 0.25, stagger: 0.18, ease: "back.out(2)" }, 6.6)
          .to(one("[data-sm-routeline]"), { scaleX: 1, duration: 0.7, ease: "none" }, 6.6);

        // 3 · Guides and trip shapes line up.
        stepAt(2, 7.5);
        tl.to(one("[data-sm-pane='b']"), { autoAlpha: 0, y: -40, duration: 0.4, ease: "power2.in" }, 7.5)
          .to(one("[data-sm-pane='c']"), { autoAlpha: 1, y: 0, duration: 0.45 }, 7.8)
          .to(q("[data-sm-card]"), { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.1 }, 8.0);

        // 4 · Every match shows its working.
        stepAt(3, 8.9);
        q("[data-sm-ring]").forEach((ring, k) => {
          const score = Number((ring as unknown as SVGElement).dataset.smRing);
          tl.to(ring, { strokeDashoffset: 100 - score, duration: 0.7, ease: "power2.out" }, 9.0 + k * 0.08);
        });
        q("[data-sm-count]").forEach((n, k) => {
          tl.add(count(n as HTMLElement, Number((n as HTMLElement).dataset.smCount)), 9.0 + k * 0.08);
        });
        tl.to(q("[data-sm-badge]"), { scale: 1, autoAlpha: 1, duration: 0.3, stagger: 0.06, ease: "back.out(2.2)" }, 9.4)
          .to(q("[data-sm-detail]"), { autoAlpha: 1, duration: 0.3, stagger: 0.05 }, 9.5);

        // 5 · The traveller picks one.
        stepAt(4, 10.4);
        tl.to(cursor, { autoAlpha: 1, duration: 0.2 }, 10.4)
          .to(cursor, moveTo("[data-sm-best]", 0.82, 0.55), 10.45)
          .fromTo(one("[data-sm-click]"), { scale: 0, autoAlpha: 0.7 }, { scale: 2.6, autoAlpha: 0, duration: 0.4, immediateRender: false }, 10.95)
          .to(one("[data-sm-best]"), { borderColor: "var(--accent)", duration: 0.2 }, 11.0)
          .to(q("[data-sm-selected]"), { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 11.0)
          .to(q("[data-sm-other]"), { opacity: 0.45, duration: 0.3 }, 11.0)
          .to(one("[data-sm-cta]"), { scale: 1.04, duration: 0.25, yoyo: true, repeat: 1 }, 11.2)
          .to({}, { duration: 0.8 });

        return () => {
          delete el.dataset.smMode;
          counters.forEach(([n], k) => {
            n.textContent = finals[k];
          });
        };
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [locale] },
  );

  const H = "text-xs font-bold tracking-[0.12em] text-ink/50 uppercase";

  return (
    <section ref={root} id="smart-match" aria-labelledby="sm-h" data-tone="soft" className="group/sm pt-[clamp(72px,10vh,120px)]">
      <div data-sm-pin className="px-[clamp(14px,3vw,40px)] lg:flex lg:h-[100svh] lg:items-center lg:py-6">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-[clamp(28px,4vw,72px)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* Narrative */}
          <div>
            <p className="text-sm font-bold text-accent">{tm("smKicker")}</p>
            <RevealText id="sm-h" className="mt-2 max-w-[15ch] text-[clamp(32px,4.2vw,62px)] leading-[1] font-extrabold tracking-[-0.04em]">
              {tm("smH")}
            </RevealText>
            <p className="mt-4 max-w-[46ch] text-base leading-[1.6] text-ink/72">{tm("smLede")}</p>

            <div className="relative mt-7 pl-6">
              <span aria-hidden="true" className="absolute top-1 bottom-1 left-0 w-[2px] rounded-full bg-line">
                <span data-sm-rail className="block h-full origin-top rounded-full bg-accent" />
              </span>
              <ol className="flex list-none flex-col gap-3.5 p-0">
                {Array.from({ length: STEPS }, (_, i) => (
                  <li key={i} data-sm-step>
                    <p className="text-[16px] font-extrabold tracking-[-0.01em]">
                      <span className="mr-2 text-accent tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      {tm(`smS${i + 1}t`)}
                    </p>
                    <p className="mt-0.5 max-w-[44ch] text-[14px] leading-[1.5] text-ink/66 lg:[@media(max-height:820px)]:hidden">
                      {tm(`smS${i + 1}b`)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Magnetic strength={0.25}>
                <button
                  type="button"
                  data-sm-cta
                  onClick={openBest}
                  className="min-h-[54px] cursor-pointer rounded-full bg-accent px-6.5 text-[15px] font-bold text-accent-ink transition-[filter] hover:brightness-110"
                >
                  {tm("smOpen", { name: best.starter.name[locale] })}
                </button>
              </Magnetic>
              <a href="#planner" className="flex min-h-11 items-center text-[15px] font-bold">
                {tm("smTry")}
              </a>
            </div>
            <p className="mt-4 text-[12.5px] text-ink/58">{tm("smExample")}</p>
            <p className="sr-only">
              {tm("smSr", {
                days: daysLabel(DEMO.days, locale, T),
                interests: interestNames,
                pace: PACES[paceIndex].label[locale],
                group: DEMO.group,
                name: best.starter.name[locale],
                score: best.score,
                region: REGIONS[data.guides[0]?.region ?? "hill"].label[locale],
              })}
            </p>
          </div>

          {/* Product window */}
          <div
            data-sm-window
            aria-hidden="true"
            className="glass relative overflow-hidden rounded-[28px] border border-line shadow-[0_60px_120px_-60px_var(--shadow)] will-change-transform"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <span className="flex items-center gap-2.5 text-[14px] font-extrabold tracking-[-0.01em]">
                <span className="relative block h-5 w-5 rounded-full bg-gold">
                  <span className="absolute inset-x-[-3px] top-[64%] h-0.5 bg-surface" />
                </span>
                SP Tours · {tm("smKicker")}
              </span>
              <span className="relative grid h-7 min-w-[150px] items-center justify-items-end">
                {statuses.map((s, i) => (
                  <span
                    key={i}
                    data-sm-status
                    className={`col-start-1 row-start-1 flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[12px] font-bold text-accent ${i === 3 ? "" : "invisible opacity-0"}`}
                  >
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent motion-reduce:animate-none" />
                    {s}
                  </span>
                ))}
              </span>
            </div>

            <div
              data-sm-body
              className="relative flex flex-col gap-6 p-5 sm:p-6 group-data-[sm-mode=scrub]/sm:h-[min(560px,calc(100svh-210px))] group-data-[sm-mode=scrub]/sm:gap-0"
            >
              {/* Pane A · answers */}
              <div data-sm-pane="a" className="flex flex-col gap-5 group-data-[sm-mode=scrub]/sm:absolute group-data-[sm-mode=scrub]/sm:inset-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-field p-4">
                    <p className={H}>{tm("smDays")}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[40px] leading-none font-extrabold tracking-[-0.04em] tabular-nums" data-sm-days>
                        {DEMO.days}
                      </span>
                      <span data-sm-days-plus className="flex h-9 w-9 items-center justify-center rounded-full border border-line-2 text-lg">
                        +
                      </span>
                    </div>
                    <span className="mt-3 block h-1 overflow-hidden rounded-full bg-line">
                      <span
                        data-sm-daybar
                        className="block h-full origin-left rounded-full bg-accent"
                        style={{ transform: `scaleX(${DEMO.days / 21})` }}
                      />
                    </span>
                  </div>
                  <div className="rounded-2xl bg-field p-4">
                    <p className={H}>{tm("smTravellers")}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[40px] leading-none font-extrabold tracking-[-0.04em] tabular-nums" data-sm-group>
                        {DEMO.group}
                      </span>
                      <span data-sm-group-plus className="flex h-9 w-9 items-center justify-center rounded-full border border-line-2 text-lg">
                        +
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className={H}>{tm("smInterests")}</p>
                  <ul className="mt-2.5 flex list-none flex-wrap gap-2 p-0">
                    {INTERESTS.map((i) => {
                      const on = DEMO.interests.includes(i.id);
                      return (
                        <li
                          key={i.id}
                          data-sm-chip={i.id}
                          className="relative overflow-hidden rounded-full border border-line-2 bg-field px-3.5 py-2 text-[13px] font-semibold"
                        >
                          {i.label[locale]}
                          {on && (
                            <span
                              data-sm-chip-on
                              className="absolute inset-0 flex items-center justify-center rounded-full bg-ink px-3.5 text-bg"
                            >
                              {i.label[locale]}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <p className={H}>{tm("smPace")}</p>
                  <div className="relative mt-2.5 grid grid-cols-3 rounded-full bg-field p-1">
                    <span className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-8px)/3)]" style={{ transform: `translateX(${paceIndex * 100}%)` }}>
                      <span data-sm-pace-pill className="block h-full rounded-full bg-surface shadow-[0_6px_16px_-8px_var(--shadow)]" />
                    </span>
                    {PACES.map((p) => (
                      <span key={p.id} data-sm-pace={p.id} className="relative py-2 text-center text-[13px] font-bold">
                        {p.label[locale]}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className={H}>{tm("smNoteLabel")}</p>
                  <p className="mt-2 flex items-center rounded-2xl bg-field px-4 py-3 text-[14px]">
                    <span data-sm-note className="inline-block overflow-hidden align-bottom whitespace-nowrap">
                      {tm("smNote")}
                    </span>
                    <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-ink motion-reduce:animate-none" />
                  </p>
                </div>
              </div>

              {/* Pane B · weighing */}
              <div data-sm-pane="b" className="flex flex-col gap-5 group-data-[sm-mode=scrub]/sm:absolute group-data-[sm-mode=scrub]/sm:inset-6">
                <p className={H}>{tm("smWeigh")}</p>
                <ul className="flex list-none flex-col gap-3 p-0">
                  {ROUTE.map((r) => {
                    const w = data.weights[r] ?? 0;
                    return (
                      <li key={r} className="grid grid-cols-[minmax(0,170px)_1fr_28px] items-center gap-3 text-[14px] font-semibold">
                        <span className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: REGIONS[r].tint }} />
                          {REGIONS[r].label[locale]}
                        </span>
                        <span className="block h-3 overflow-hidden rounded-full bg-line">
                          <span
                            data-sm-bar
                            className="block h-full origin-left rounded-full"
                            style={{ width: `${(w / data.max) * 100}%`, background: REGIONS[r].tint }}
                          />
                        </span>
                        <span className="text-right tabular-nums" data-sm-weight={w}>
                          {w}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-2 rounded-2xl bg-field p-4">
                  <p className={H}>{tm("smSuggested")}</p>
                  <div className="relative mt-4 flex items-start justify-between">
                    <span className="absolute top-[7px] right-[8%] left-[8%] h-[2px] bg-line">
                      <span data-sm-routeline className="block h-full origin-left bg-accent" />
                    </span>
                    {data.route.map((r) => (
                      <span key={r} className="relative flex flex-1 flex-col items-center gap-2 text-center text-[12.5px] font-bold">
                        <span data-sm-routedot className="block h-4 w-4 rounded-full border-[3px] border-surface" style={{ background: REGIONS[r].tint }} />
                        {REGIONS[r].label[locale]}
                      </span>
                    ))}
                  </div>
                  <p className="mt-4 text-[13px] text-ink/66">
                    {daysLabel(DEMO.days, locale, T)} · {PACES[paceIndex].label[locale]}
                  </p>
                </div>
              </div>

              {/* Pane C · matches */}
              <div data-sm-pane="c" className="flex flex-col gap-4 group-data-[sm-mode=scrub]/sm:absolute group-data-[sm-mode=scrub]/sm:inset-6">
                <p className={H}>{tm("smGuides")}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {data.guides.map((g) => (
                    <div key={g.region} data-sm-card data-sm-other className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
                      <span
                        className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-[13px] font-extrabold text-[#0E1B1D]"
                        style={{ background: REGIONS[g.region].tint }}
                      >
                        {REGIONS[g.region].label[locale].charAt(0)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold tracking-[0.1em] text-ink/50 uppercase">{tm("smGuideRole")}</span>
                        <span className="block truncate text-[14.5px] font-extrabold tracking-[-0.01em]">
                          {REGIONS[g.region].label[locale]}
                        </span>
                        <span className="mt-1 flex flex-wrap gap-1.5">
                          <span data-sm-badge className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent">
                            <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
                              <path d="M2 6.5 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            {tm("smLicensed")}
                          </span>
                          <span data-sm-badge className="inline-flex rounded-full border border-line-2 px-2 py-0.5 text-[11px] font-bold text-ink/72">
                            {tm("smSpeaks", { language: localeLabels[locale] })}
                          </span>
                        </span>
                      </span>
                      <Ring score={g.score} />
                    </div>
                  ))}
                </div>

                <p className={`${H} mt-1`}>{tm("smShapes")}</p>
                <ul className="flex list-none flex-col gap-2.5 p-0">
                  {data.shapes.map((m, k) => {
                    const pace = PACES.find((p) => p.id === m.starter.pace) ?? PACES[1];
                    const price = SHAPE_PRICES[m.starter.id];
                    return (
                      <li
                        key={m.starter.id}
                        data-sm-card
                        {...(k === 0 ? { "data-sm-best": "" } : { "data-sm-other": "" })}
                        className={`relative flex items-center gap-4 rounded-2xl border-2 bg-surface p-3.5 ${k === 0 ? "border-accent" : "border-line"}`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-[16px] font-extrabold tracking-[-0.01em]">{m.starter.name[locale]}</span>
                            {k === 0 && (
                              <span data-sm-selected className="inline-flex flex-none items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-accent-ink">
                                <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
                                  <path d="M2 6.5 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                {tm("smStatus4")}
                              </span>
                            )}
                          </span>
                          <span data-sm-detail className="mt-1 block text-[13px] text-ink/66">
                            {daysLabel(m.starter.days, locale, T)} · {pace.label[locale]} · {tm("smDrive", { hours: m.drive })}
                          </span>
                          <span data-sm-detail className="mt-1 block text-[13px] font-bold text-accent">
                            {price ?? tm("smQuote", { time: t("stat2v") })}
                          </span>
                        </span>
                        <Ring score={m.score} />
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Demo cursor (desktop sequence only). */}
              <span data-sm-cursor data-sm-desktop-only className="pointer-events-none invisible absolute top-0 left-0 z-10 opacity-0">
                <span data-sm-click className="absolute -top-3 -left-3 block h-6 w-6 rounded-full bg-accent/40 opacity-0" />
                <svg width="22" height="22" viewBox="0 0 24 24" className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)]">
                  <path d="M4 2.5 19.5 11 12 12.6 8.6 20z" fill="#0E1B1D" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
