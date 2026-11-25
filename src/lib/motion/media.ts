/**
 * Media conditions used with gsap.matchMedia(). Animations are only built for
 * the conditions they suit, and matchMedia reverts them automatically when a
 * condition stops matching (window resized, OS motion setting changed).
 */
export const MQ = {
  /** The visitor has not asked the OS to reduce motion. */
  motionOk: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  /** Layouts wide enough for pinned and horizontal sequences. */
  desktop: "(min-width: 1024px)",
  /** Mouse or trackpad: magnetic buttons and hover intent make sense. */
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

/** Full-motion desktop: pinned storytelling, horizontal gallery, stacks. */
export const FULL_MOTION = `${MQ.motionOk} and ${MQ.desktop}`;
/** Phones and tablets with motion allowed: light, non-pinned animation. */
export const LIGHT_MOTION = `${MQ.motionOk} and (max-width: 1023px)`;

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches
  );
}
