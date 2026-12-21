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

/**
 * True when the browser can draw the 3D studio with a real graphics chip.
 * Software renderers (SwiftShader, llvmpipe, Microsoft Basic Render) draw a frame in
 * hundreds of milliseconds and would freeze scrolling, so those keep the still image.
 * Add ?3d to the address to force the 3D scene anyway, for testing.
 */
export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    const params = new URLSearchParams(location.search);
    if (params.has("3d") || params.has("capture")) return true;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}
