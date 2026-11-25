"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { Link, usePathname } from "@/i18n/navigation";

export interface MobileMenuLink {
  href: string;
  label: string;
}

const sheet: Variants = {
  closed: { clipPath: "inset(0% 0% 100% 0%)" },
  open: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.05, delayChildren: 0.06 },
  },
  exit: { clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.32, ease: [0.7, 0, 0.84, 0] } },
};

const row: Variants = {
  closed: { opacity: 0, y: 16 },
  open: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export function MobileMenu({
  links,
  waHref,
  waLabel,
  openLabel,
  closeLabel,
}: {
  links: MobileMenuLink[];
  waHref: string;
  waLabel: string;
  openLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const close = () => setOpen(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div data-menu-open={open ? "true" : "false"} className="min-[1000px]:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-[12px] border border-line-2 bg-surface/70"
      >
        <span
          className={`absolute block h-0.5 w-4.5 rounded-sm bg-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${open ? "rotate-45" : "-translate-y-[5px]"}`}
        />
        <span
          className={`absolute block h-0.5 w-4.5 rounded-sm bg-ink transition-opacity duration-300 ${open ? "opacity-0" : "opacity-100"}`}
        />
        <span
          className={`absolute block h-0.5 w-4.5 rounded-sm bg-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${open ? "-rotate-45" : "translate-y-[5px]"}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            variants={sheet}
            initial="closed"
            animate="open"
            exit="exit"
            className="glass-strong absolute inset-x-0 top-full max-h-[calc(100svh-64px)] overflow-y-auto border-b border-line shadow-[0_30px_60px_-30px_var(--shadow)]"
            data-lenis-prevent
          >
            <nav aria-label="Mobile" className="flex flex-col px-[clamp(14px,3vw,40px)] pt-2 pb-5">
              {links.map((link) => (
                <motion.div key={link.href} variants={row}>
                  <Link
                    href={link.href}
                    onClick={close}
                    className="flex min-h-14 items-center justify-between border-b border-line text-[22px] font-extrabold tracking-[-0.02em] text-ink hover:text-ink"
                  >
                    {link.label}
                    <span aria-hidden="true" className="text-base text-accent">→</span>
                  </Link>
                </motion.div>
              ))}
              <motion.div variants={row}>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener"
                  onClick={close}
                  className="mt-5 flex min-h-[54px] items-center justify-center gap-2.5 rounded-full bg-accent text-[15px] font-bold text-accent-ink hover:text-accent-ink"
                >
                  <span className="h-2 w-2 rounded-full bg-accent-ink" aria-hidden="true" />
                  {waLabel}
                </a>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
