/**
 * Quality tiers. The starting tier is guessed from the device and lowered
 * automatically if the frame rate drops (see PerformanceMonitor in StudioCanvas).
 */
export type Tier = "high" | "medium" | "low";

export const tierSettings: Record<
  Tier,
  { dpr: [number, number]; reflection: boolean; envFrames: number; shadowRes: number; sweep: boolean }
> = {
  high: { dpr: [1, 2], reflection: true, envFrames: Infinity, shadowRes: 1024, sweep: true },
  medium: { dpr: [1, 1.5], reflection: true, envFrames: Infinity, shadowRes: 512, sweep: true },
  low: { dpr: [1, 1], reflection: true, envFrames: 1, shadowRes: 256, sweep: false },
};

export function initialTier(): Tier {
  if (typeof navigator === "undefined") return "medium";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const mobile = /Android|iPhone|iPad|Mobile/i.test(nav.userAgent) || window.matchMedia("(pointer: coarse)").matches;
  if (mobile) return cores >= 8 && memory >= 6 ? "medium" : "low";
  if (cores >= 8 && memory >= 8) return "high";
  return "medium";
}

export function lowerTier(t: Tier): Tier {
  return t === "high" ? "medium" : "low";
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
