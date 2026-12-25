"use client";

import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], svg, [data-cursor="pointer"]';
const BASE_SIZE = 56;
const NORMAL_SCALE = 14 / BASE_SIZE; // 0.25 -> 14px
const HOVER_SCALE = 1; // 56px

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointerQuery = window.matchMedia("(any-pointer: fine)");

    const updateEnabled = () => {
      const isFinePointer = finePointerQuery.matches;
      setEnabled(isFinePointer);
      document.documentElement.classList.toggle("custom-cursor-enabled", isFinePointer);
      document.documentElement.style.cursor = isFinePointer ? "none" : "";
      document.body.style.cursor = isFinePointer ? "none" : "";
    };

    updateEnabled();
    finePointerQuery.addEventListener("change", updateEnabled);

    return () => {
      finePointerQuery.removeEventListener("change", updateEnabled);
      document.documentElement.classList.remove("custom-cursor-enabled");
      document.documentElement.style.cursor = "";
      document.body.style.cursor = "";
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let currentScale = NORMAL_SCALE;
    let targetScale = NORMAL_SCALE;
    let visible = false;
    let rafId = 0;

    const applyTransform = () => {
      const offset = BASE_SIZE / 2;
      cursorEl.style.transform = `translate3d(${currentX - offset}px, ${currentY - offset}px, 0) scale(${currentScale})`;
      cursorEl.style.opacity = visible ? "1" : "0";
    };

    const tick = () => {
      const noDelay = reducedMotionQuery.matches;
      const posEase = noDelay ? 1 : 0.2;
      const scaleEase = noDelay ? 1 : 0.18;

      currentX += (targetX - currentX) * posEase;
      currentY += (targetY - currentY) * posEase;
      currentScale += (targetScale - currentScale) * scaleEase;

      applyTransform();

      const dx = Math.abs(targetX - currentX);
      const dy = Math.abs(targetY - currentY);
      const ds = Math.abs(targetScale - currentScale);

      if (!noDelay && (dx > 0.05 || dy > 0.05 || ds > 0.001)) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentX = targetX;
        currentY = targetY;
        currentScale = targetScale;
        applyTransform();
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
      }

      const target = event.target instanceof Element ? event.target : null;
      const isInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      targetScale = isInteractive ? HOVER_SCALE : NORMAL_SCALE;

      scheduleTick();
    };

    const onMouseLeave = () => {
      visible = false;
      applyTransform();
    };

    const onMouseEnter = () => {
      visible = true;
      scheduleTick();
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[99999] h-[56px] w-[56px] rounded-full bg-white opacity-0 mix-blend-difference will-change-transform"
    />
  );
}
