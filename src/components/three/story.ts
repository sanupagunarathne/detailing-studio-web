/**
 * Scroll state shared between the page (GSAP ScrollTrigger) and the 3D scene.
 * Plain mutable object: the scene reads it every frame without React re-renders.
 *
 * Every value is 0..1 and comes straight from scroll position,
 * so scrolling back reverses everything exactly.
 */
export type Story = {
  /** 0 at the top of the page, 1 when the wash section reaches the top. */
  heroOut: number;
  /** Progress through the pinned wash section. */
  wash: number;
  polish: number;
  ceramic: number;
  ppf: number;
  picker: number;
};

/** Car parts chosen in the service picker (see src/data/services.ts). */
export const highlight = { parts: new Set<string>() };

export const story: Story = { heroOut: 0, wash: 0, polish: 0, ceramic: 0, ppf: 0, picker: 0 };

const listeners = new Set<() => void>();
export function onStoryChange(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function setStory(patch: Partial<Story>) {
  Object.assign(story, patch);
  listeners.forEach((fn) => fn());
}
export function setHighlight(parts: readonly string[]) {
  highlight.parts = new Set(parts);
  listeners.forEach((fn) => fn());
}

/** Wash step boundaries, used by the text highlight and the reduced-motion still views. */
export const washSteps = [
  { from: 0, to: 0.28 }, // Dusty arrival
  { from: 0.28, to: 0.56 }, // Foam
  { from: 0.56, to: 1.0001 }, // Rinse
];

/** With reduced motion: one still view per step instead of continuous motion. */
export function stillWash(p: number): number {
  if (p <= 0) return 0;
  if (p < washSteps[1].from) return 0.06;
  if (p < washSteps[2].from) return 0.5;
  if (p < 1) return 0.85;
  return 1;
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Maps v from [a, b] to [0, 1], clamped. */
export const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** With reduced motion: one still view per service section. */
export function stillSection(p: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return 0.55;
}
