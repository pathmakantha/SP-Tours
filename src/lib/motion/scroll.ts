import type Lenis from "lenis";

/**
 * The page's Lenis instance, when smooth scrolling is active. It is only
 * created for fine pointers with motion allowed; touch devices and
 * reduced-motion visitors keep native scrolling, so callers must handle null.
 */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

export function getLenis(): Lenis | null {
  return lenis;
}

/** Height of the fixed header, so anchored content isn't hidden under it. */
export const HEADER_OFFSET = 72;

/**
 * Scrolls to an element through Lenis when it is running (so the move is
 * eased and stays in sync with ScrollTrigger), or natively otherwise.
 */
export function scrollToElement(el: HTMLElement, offset = HEADER_OFFSET) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis) {
    lenis.scrollTo(el, { offset: -offset, immediate: reduce, duration: 1.4 });
    return;
  }
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - offset,
    behavior: reduce ? "auto" : "smooth",
  });
}
