"use client";

import { useEffect, useRef, useState } from "react";
import { createTempleNightRenderer } from "./templeNightRenderer.js";

export type TempleNightVariant = "temple-night" | "yosemite-sunset" | "presidio-sunset" | "lake-louise";

export type TempleNightSceneProps = {
  className?: string;
  variant?: TempleNightVariant;
  paused?: boolean;
};

export function TempleNightScene({ className = "", variant = "temple-night", paused = false }: TempleNightSceneProps) {
  if (variant !== "temple-night") {
    return <div className={`temple-night-scene${className ? ` ${className}` : ""}`} data-state="unavailable" />;
  }
  return <TempleNightWorld className={className} paused={paused} />;
}

function TempleNightWorld({ className = "", paused = false }: { className?: string; paused?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const syncPauseRef = useRef<((nextPaused: boolean) => void) | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return undefined;

    const failUnavailable = () => {
      queueMicrotask(() => setState("unavailable"));
    };

    let renderer;
    try {
      renderer = createTempleNightRenderer(canvas);
    } catch {
      failUnavailable();
      return undefined;
    }
    if (!renderer) {
      failUnavailable();
      return undefined;
    }

    let frame = 0;
    let visible = true;
    let disposed = false;
    let rendered = false;

    const schedule = () => {
      if (!disposed && visible && !pausedRef.current && !document.hidden && !frame) {
        frame = requestAnimationFrame(render);
      }
    };
    syncPauseRef.current = (nextPaused: boolean) => {
      pausedRef.current = nextPaused;
      if (nextPaused && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!nextPaused) {
        schedule();
      }
    };
    const render = (time: number) => {
      frame = 0;
      renderer.render(time);
      if (!rendered) {
        rendered = true;
        setState("ready");
      }
      if (!renderer.reducedMotion) schedule();
    };
    const resize = () => {
      renderer.resize();
      schedule();
    };
    const setPointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1;
      const y = 1 - ((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2;
      renderer.setPointer(x, y, true);
      schedule();
    };
    const clearPointer = () => {
      renderer.setPointer(0, 0, false);
      schedule();
    };
    const onVisibility = () => {
      if (document.hidden && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        schedule();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        schedule();
      }
    });
    intersectionObserver.observe(host);
    canvas.addEventListener("pointermove", setPointer, { passive: true });
    canvas.addEventListener("pointerenter", setPointer, { passive: true });
    canvas.addEventListener("pointerleave", clearPointer, { passive: true });
    window.addEventListener("blur", clearPointer);
    document.addEventListener("visibilitychange", onVisibility);
    resize();

    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", setPointer);
      canvas.removeEventListener("pointerenter", setPointer);
      canvas.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("blur", clearPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      syncPauseRef.current = null;
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    syncPauseRef.current?.(paused);
  }, [paused]);

  return (
    <div className={`temple-night-scene${className ? ` ${className}` : ""}`} ref={hostRef} data-state={state}>
      <canvas
        ref={canvasRef}
        className={`temple-night-canvas${state === "ready" ? " is-ready" : ""}`}
        aria-label="Interactive Kage mountain temple world after dark"
      />
    </div>
  );
}
