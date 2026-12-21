"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useSelection } from "@/components/selection/SelectionProvider";
import { initialTier, webglAvailable, type Tier } from "./quality";
import { setHighlight } from "./story";

const StudioCanvas = dynamic(() => import("./StudioCanvas"), { ssr: false });

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeReduced(cb: () => void) {
  const m = window.matchMedia(reducedQuery);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const noop = () => () => {};

/**
 * Loads the 3D studio after the page and the still image are in place.
 * Keeps the still image if WebGL is not available or the model fails.
 * Pauses rendering whenever the stage is off screen.
 */
export function StageClient() {
  const ref = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const reducedMotion = useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);
  const capture = useSyncExternalStore(noop, () => new URLSearchParams(location.search).has("capture"), () => false);
  const { parts } = useSelection();
  const partsKey = parts.join(",");
  useEffect(() => setHighlight(partsKey ? partsKey.split(",") : []), [partsKey]);
  const [tier] = useState<Tier>(() => (typeof window === "undefined" ? "medium" : initialTier()));

  useEffect(() => {
    if (!webglAvailable()) return;
    let cancelled = false;
    const go = () => !cancelled && setStart(true);
    const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 600));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", idle);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onReady = useCallback(() => {
    // Wait two frames so the first rendered image is on screen before showing the canvas.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setReady(true);
        (window as unknown as { __studioReady?: boolean }).__studioReady = true;
      }),
    );
  }, []);

  return (
    <div
      ref={ref}
      className={`absolute inset-0 transition-opacity ease-out ${ready ? "opacity-100" : "opacity-0"} ${
        reducedMotion ? "duration-0" : "duration-700"
      }`}
    >
      {start && (
        <ErrorBoundaryLite>
          <StudioCanvas visible={visible} reducedMotion={reducedMotion} initial={tier} capture={capture} onReady={onReady} />
        </ErrorBoundaryLite>
      )}
    </div>
  );
}

class ErrorBoundaryLite extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
