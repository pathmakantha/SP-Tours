"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Photo } from "@/components/photo";
import { scrollToPlanner, useDraft } from "@/components/draft-context";
import { STARTERS } from "@/lib/site-data";
import { MQ } from "@/lib/motion/media";

export interface MegaDest {
  slug: string;
  href: string;
  short: string;
  tagline: string;
  region: string;
  photo: string;
}

export interface MegaShape {
  id: string;
  name: string;
  meta: string;
}

const panel: Variants = {
  closed: { clipPath: "inset(0% 0% 100% 0% round 0px 0px 28px 28px)", opacity: 0.6 },
  open: {
    clipPath: "inset(0% 0% 0% 0% round 0px 0px 28px 28px)",
    opacity: 1,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.045, delayChildren: 0.08 },
  },
  exit: {
    clipPath: "inset(0% 0% 100% 0% round 0px 0px 28px 28px)",
    opacity: 0.6,
    transition: { duration: 0.35, ease: [0.7, 0, 0.84, 0] },
  },
};

const item: Variants = {
  closed: { opacity: 0, y: 18 },
  open: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};

/**
 * "Destinations" mega-menu: a disclosure button that opens a full-width
 * glass panel with every destination and a few ready-made trip shapes.
 * Opens on click (and, for a mouse, on hover with a short intent delay),
 * closes on Escape, outside click, leaving, or navigating. Escape returns
 * focus to the button. Choosing a shape loads it into the trip planner.
 */
export function MegaMenu({
  label,
  dests,
  shapes,
  allLabel,
  allHref,
  destsHeading,
  shapesHeading,
}: {
  label: string;
  dests: MegaDest[];
  shapes: MegaShape[];
  allLabel: string;
  allHref: string;
  destsHeading: string;
  shapesHeading: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { applyStarter } = useDraft();

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const close = useCallback(() => {
    clear();
    setOpen(false);
  }, []);

  // Close on navigation.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        buttonRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, close]);

  useEffect(() => clear, []);

  const hoverable = () => window.matchMedia(MQ.finePointer).matches;
  const onEnter = () => {
    if (!hoverable()) return;
    clear();
    timer.current = setTimeout(() => setOpen(true), 90);
  };
  const onLeave = () => {
    if (!hoverable()) return;
    clear();
    timer.current = setTimeout(() => setOpen(false), 220);
  };

  const pickShape = (id: string) => {
    const st = STARTERS.find((s) => s.id === id);
    if (!st) return;
    applyStarter(st);
    close();
    if (pathname === "/") setTimeout(scrollToPlanner, 40);
    else router.push("/#planner");
  };

  return (
    <div
      ref={wrapRef}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      data-menu-open={open ? "true" : "false"}
      // Static so the panel spans the header, not this button.
      className="static"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          clear();
          setOpen((v) => !v);
        }}
        className="flex min-h-11 cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-[15px] font-medium text-ink/72 transition-colors hover:text-ink aria-expanded:text-ink"
      >
        {label}
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden="true"
          className={`transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${open ? "rotate-180" : ""}`}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            key="mega"
            variants={panel}
            initial="closed"
            animate="open"
            exit="exit"
            className="glass-strong absolute inset-x-0 top-full border-b border-line shadow-[0_40px_80px_-40px_var(--shadow)]"
          >
            <div className="mx-auto grid max-w-[1400px] gap-8 px-[clamp(14px,3vw,40px)] pt-6 pb-8 lg:grid-cols-[1fr_300px]">
              <div>
                <motion.p variants={item} className="text-xs font-bold tracking-[0.14em] text-ink/58 uppercase">
                  {destsHeading}
                </motion.p>
                <ul className="mt-4 grid list-none grid-cols-5 gap-3 p-0">
                  {dests.map((d) => (
                    <motion.li key={d.slug} variants={item}>
                      <Link
                        href={d.href}
                        onClick={close}
                        className="group flex flex-col gap-2.5 rounded-2xl text-ink outline-offset-4 hover:text-ink"
                      >
                        <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-deep2">
                          <span className="absolute inset-0 block transition-transform duration-[1.1s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07] group-focus-visible:scale-[1.07]">
                            <Photo label={d.photo} sizes="220px" />
                          </span>
                          <span className="absolute top-2.5 left-2.5 rounded-md bg-white/90 px-2 py-1 text-[11px] font-bold text-[#0E1B1D]">
                            {d.region}
                          </span>
                        </span>
                        <span className="text-[15px] leading-tight font-extrabold tracking-[-0.01em]">{d.short}</span>
                        <span className="line-clamp-2 text-[13px] leading-snug text-ink/66">{d.tagline}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col border-l border-line pl-8">
                <motion.p variants={item} className="text-xs font-bold tracking-[0.14em] text-ink/58 uppercase">
                  {shapesHeading}
                </motion.p>
                <ul className="mt-4 flex list-none flex-col gap-1 p-0">
                  {shapes.map((s) => (
                    <motion.li key={s.id} variants={item}>
                      <button
                        type="button"
                        onClick={() => pickShape(s.id)}
                        className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-none bg-transparent px-3 py-3 text-left text-ink transition-colors hover:bg-accent-soft"
                      >
                        <span>
                          <span className="block text-[15px] font-bold">{s.name}</span>
                          <span className="block text-[13px] text-ink/58">{s.meta}</span>
                        </span>
                        <span aria-hidden="true" className="text-accent transition-transform duration-300 group-hover:translate-x-1">→</span>
                      </button>
                    </motion.li>
                  ))}
                </ul>
                <motion.div variants={item} className="mt-auto pt-4">
                  <Link href={allHref} onClick={close} className="inline-flex min-h-11 items-center text-[15px] font-bold">
                    {allLabel}
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
