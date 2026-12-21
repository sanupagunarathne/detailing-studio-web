"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";
import { setStory, washSteps } from "./story";

/**
 * Links page sections to the 3D scene with ScrollTrigger.
 * It only reads scroll position: normal scrolling is never blocked or hijacked.
 */
export function ScrollDirector() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const triggers: ScrollTrigger[] = [];
    const add = (vars: ScrollTrigger.Vars) => triggers.push(ScrollTrigger.create(vars));

    add({
      trigger: "#wash",
      start: "top bottom",
      end: "top top",
      onUpdate: (st) => setStory({ heroOut: st.progress }),
    });

    const steps = Array.from(document.querySelectorAll<HTMLElement>("[data-wash] [data-step]"));
    let active = -1;
    const highlight = (p: number) => {
      const i = washSteps.findIndex((s) => p >= s.from && p < s.to);
      if (i === active) return;
      active = i;
      steps.forEach((el, n) => {
        el.dataset.active = n === i ? "true" : "false";
        if (n === i) el.setAttribute("aria-current", "step");
        else el.removeAttribute("aria-current");
      });
    };
    highlight(0);
    add({
      trigger: "#wash",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (st) => {
        setStory({ wash: st.progress });
        highlight(Math.min(st.progress, 0.9999));
      },
    });

    for (const id of ["polish", "ceramic", "ppf"] as const) {
      add({ trigger: `#${id}`, start: "top bottom", end: "bottom bottom", onUpdate: (st) => setStory({ [id]: st.progress }) });
    }
    add({ trigger: "#choose", start: "top bottom", end: "top top", onUpdate: (st) => setStory({ picker: st.progress }) });

    // Layout can shift once fonts and images load
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh, { once: true });
    document.fonts?.ready.then(refresh);

    return () => {
      triggers.forEach((t) => t.kill());
      window.removeEventListener("load", refresh);
    };
  }, []);

  return null;
}
