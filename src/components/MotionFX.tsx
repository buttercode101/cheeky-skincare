"use client";

import { useEffect } from "react";

/**
 * Global motion layer: scroll reveals, pointer spotlight + gentle 3D tilt,
 * aurora parallax and tactile button ripples. Everything is transform/opacity
 * only, gated behind fine pointers and prefers-reduced-motion.
 */
export default function MotionFX() {
  useEffect(() => {
    const html = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduceMotion.matches) return;

    let raf = 0;
    let lastEvent: PointerEvent | null = null;
    let lastSpot: Element | null = null;
    let lastTilt: HTMLElement | null = null;

    const resetTilt = (el: HTMLElement | null) => {
      if (!el) return;
      delete el.dataset.tilting;
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer.matches) return;
      lastEvent = e;
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const ev = lastEvent;
        if (!ev) return;
        const target = ev.target as Element | null;
        if (!target || !(target instanceof Element)) return;

        // Page-wide aurora / orb parallax (-1..1)
        const px = (ev.clientX / window.innerWidth) * 2 - 1;
        const py = (ev.clientY / window.innerHeight) * 2 - 1;
        html.style.setProperty("--px", px.toFixed(3));
        html.style.setProperty("--py", py.toFixed(3));

        // Spotlight coordinates for glass surfaces
        const spot = target.closest(".glass, .glass-flat, .glass-tint, .tilt, .btn, .glass-card");
        if (spot && spot !== lastSpot) lastSpot = spot;
        if (spot) {
          const r = spot.getBoundingClientRect();
          const mx = Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100));
          const my = Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100));
          (spot as HTMLElement).style.setProperty("--mx", `${mx.toFixed(1)}%`);
          (spot as HTMLElement).style.setProperty("--my", `${my.toFixed(1)}%`);
        }

        // 3D tilt for explicitly marked elements
        const tilt = target.closest<HTMLElement>("[data-tilt]");
        if (tilt !== lastTilt) {
          if (lastTilt && lastTilt !== tilt) resetTilt(lastTilt);
          lastTilt = tilt;
        }
        if (tilt) {
          const r = tilt.getBoundingClientRect();
          const max = Math.max(0.5, Math.min(8, parseFloat(tilt.dataset.tilt || "4") || 4));
          const nx = ((ev.clientX - r.left) / r.width) * 2 - 1;
          const ny = ((ev.clientY - r.top) / r.height) * 2 - 1;
          tilt.dataset.tilting = "true";
          tilt.style.setProperty("--rx", `${(-ny * max).toFixed(2)}deg`);
          tilt.style.setProperty("--ry", `${(nx * max).toFixed(2)}deg`);
          // local spotlight
          tilt.style.setProperty("--mx", `${(((nx + 1) / 2) * 100).toFixed(1)}%`);
          tilt.style.setProperty("--my", `${(((ny + 1) / 2) * 100).toFixed(1)}%`);
        }
      });
    };

    const onPointerLeave = () => {
      html.style.removeProperty("--px");
      html.style.removeProperty("--py");
      resetTilt(lastTilt);
      lastTilt = null;
    };

    // Tactile ripple on primary interactive controls
    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion.matches) return;
      const target = e.target as Element | null;
      if (!target || !(target instanceof Element)) return;
      const host = target.closest<HTMLElement>(".btn, .dock-fab, .mood-btn");
      if (!host || host.matches(":disabled, [aria-disabled='true']")) return;
      const r = host.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const ink = document.createElement("span");
      ink.className = "ripple";
      ink.setAttribute("aria-hidden", "true");
      ink.style.width = `${size}px`;
      ink.style.height = `${size}px`;
      ink.style.left = `${e.clientX - r.left - size / 2}px`;
      ink.style.top = `${e.clientY - r.top - size / 2}px`;
      host.appendChild(ink);
      const cleanup = () => ink.remove();
      ink.addEventListener("animationend", cleanup, { once: true });
      window.setTimeout(cleanup, 650);
    };

    // Scroll reveal
    const revealSel = "[data-reveal]";
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    const observed = new WeakSet<Element>();

    const startReveal = () => {
      if (reduceMotion.matches) return;
      html.classList.add("reveal-ready");
      io = new IntersectionObserver(
        (entries) => {
          let staged = 0;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target as HTMLElement;
            el.style.setProperty("--reveal-delay", `${Math.min(staged, 5) * 55}ms`);
            el.classList.add("is-in");
            io?.unobserve(el);
            staged += 1;
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
      );
      const scan = (root: ParentNode = document) => {
        root.querySelectorAll?.(revealSel).forEach((el) => {
          if (observed.has(el)) return;
          observed.add(el);
          io?.observe(el);
        });
      };
      scan();
      mo = new MutationObserver((mutations) => {
        for (const m of mutations) {
          m.addedNodes.forEach((node) => {
            if (!(node instanceof Element)) return;
            if (node.matches(revealSel)) {
              if (!observed.has(node)) {
                observed.add(node);
                io?.observe(node);
              }
            }
            scan(node);
          });
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    };

    if (!reduceMotion.matches) {
      startReveal();
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      mo?.disconnect();
    };
  }, []);

  return null;
}
