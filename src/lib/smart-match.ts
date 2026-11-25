import { INTERESTS, PACES, REGIONS, ROUTE, STARTERS } from "./site-data";
import type { Starter } from "./types";

/**
 * Smart Match: scores SP Tours' trip shapes and driver-guide specialities
 * against a traveller's answers, using the same interest → region weights
 * that drive the trip planner. Pure functions, no randomness, so the scroll
 * demo and the real planner always agree.
 */

export interface MatchPrefs {
  days: number;
  interests: string[];
  pace: string;
  group: number;
}

export type RegionWeights = Record<string, number>;

/** Interest weights summed per region, in route order (zeros included). */
export function regionWeights(interests: string[]): RegionWeights {
  const w: RegionWeights = Object.fromEntries(ROUTE.map((r) => [r, 0]));
  INTERESTS.filter((i) => interests.includes(i.id)).forEach((i) => {
    Object.entries(i.w).forEach(([r, v]) => {
      w[r] = (w[r] ?? 0) + v;
    });
  });
  return w;
}

function cosine(a: RegionWeights, b: RegionWeights): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  ROUTE.forEach((r) => {
    dot += (a[r] ?? 0) * (b[r] ?? 0);
    na += (a[r] ?? 0) ** 2;
    nb += (b[r] ?? 0) ** 2;
  });
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

export interface ShapeMatch {
  starter: Starter;
  /** 0–100. */
  score: number;
  /** Regions the shape visits, strongest first. */
  regions: string[];
}

/**
 * Ranks trip shapes: 60% how closely their regions match the traveller's
 * interests, 25% how close the length is, 15% whether the pace matches.
 */
export function matchShapes(prefs: MatchPrefs, limit = 3): ShapeMatch[] {
  const want = regionWeights(prefs.interests);
  return STARTERS.map((starter) => {
    const has = regionWeights(starter.interests);
    const fit = cosine(want, has);
    const length = 1 - Math.abs(prefs.days - starter.days) / Math.max(prefs.days, starter.days);
    const pace = starter.pace === prefs.pace ? 1 : 0.4;
    const score = Math.round(100 * (0.6 * fit + 0.25 * length + 0.15 * pace));
    const regions = ROUTE.filter((r) => has[r] > 0).sort((a, b) => has[b] - has[a]);
    return { starter, score, regions };
  })
    .sort((a, b) => b.score - a.score || a.starter.days - b.starter.days)
    .slice(0, limit);
}

export interface GuideMatch {
  /** Region key: the guide's home ground. */
  region: string;
  score: number;
}

/**
 * Driver-guides are matched by home region: the region the traveller's
 * interests pull hardest toward scores highest. Every guide is licensed and
 * the team covers all five site languages, so those are shown as checks
 * rather than scored.
 */
export function matchGuides(prefs: MatchPrefs, limit = 2): GuideMatch[] {
  const w = regionWeights(prefs.interests);
  const max = Math.max(...Object.values(w), 1);
  return ROUTE.filter((r) => w[r] > 0)
    .map((region) => ({ region, score: Math.round(100 * (0.65 * (w[region] / max) + 0.3)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function regionTint(region: string): string {
  return REGIONS[region]?.tint ?? "#8FBF9F";
}

export function paceLabelId(pace: string): string {
  return (PACES.find((p) => p.id === pace) ?? PACES[1]).id;
}
