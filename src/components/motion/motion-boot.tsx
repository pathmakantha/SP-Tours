/**
 * Adds a `motion` class to <html> before first paint when the visitor allows
 * motion. CSS uses it to hold above-the-fold elements in their pre-entrance
 * state, so the server-rendered page never flashes in and then animates.
 * Without JavaScript, or with reduced motion, the class is never added and
 * everything renders in its final state. Pattern from Next's "Preventing
 * flash before hydration" guide: the script only executes on the server
 * render, so soft navigations don't re-run it (the class persists anyway).
 */
const SCRIPT =
  "try{if(window.matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('motion')}catch(e){}";

export function MotionBoot() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SCRIPT }}
    />
  );
}
