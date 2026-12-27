"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import gsap from "gsap";
import { Briefcase, FileText, Users } from "lucide-react";
import { useTheme } from "next-themes";
import GradientASCII from "./GradientASCII";

type PreloaderState = "idle" | "installing" | "ready" | "opened";

const PreloaderStageContext = createContext<PreloaderState>("idle");
const VisitorCountContext = createContext<number | null>(null);

export function usePreloaderStage(): PreloaderState {
  return useContext(PreloaderStageContext);
}

export function useVisitorCount(): number | null {
  return useContext(VisitorCountContext);
}

const SESSION_KEY = "sujal_portfolio_installed";
const VISITOR_STORAGE_KEY = "sujal_portfolio_visitor_id";
const VISITOR_REFRESH_INTERVAL_MS = 15_000;

let visitorRegistrationPromise: Promise<number | null> | null = null;

function isLocalOrDevEnvironment(): boolean {
  if (typeof window === "undefined") return true;
  if (process.env.NODE_ENV === "development") return true;
  const host = window.location.hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host.endsWith(".local")
  );
}

function getOrCreateVisitorId(): string | null {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing) return existing;
    const generated = window.crypto.randomUUID();
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return null;
  }
}

async function fetchVisitorCount(signal?: AbortSignal): Promise<number | null> {
  try {
    const res = await fetch("/api/visitors", {
      method: "GET",
      cache: "no-store",
      signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { count?: unknown };
    return typeof data.count === "number" && Number.isFinite(data.count)
      ? data.count
      : null;
  } catch {
    return null;
  }
}

function registerOrFetchVisitorOnce(): Promise<number | null> {
  if (visitorRegistrationPromise) {
    return visitorRegistrationPromise;
  }

  visitorRegistrationPromise = (async () => {
    if (isLocalOrDevEnvironment()) {
      return fetchVisitorCount();
    }

    const visitorId = getOrCreateVisitorId();
    if (!visitorId) {
      return fetchVisitorCount();
    }

    try {
      const res = await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId }),
        cache: "no-store",
      });
      if (!res.ok) {
        return fetchVisitorCount();
      }
      const data = (await res.json()) as { count?: unknown };
      return typeof data.count === "number" && Number.isFinite(data.count)
        ? data.count
        : null;
    } catch {
      return null;
    }
  })();

  return visitorRegistrationPromise;
}

const CRITICAL_IMAGES = [
  "/helmet.webp",
  "/audio/cover.jpg",
];

function preloadCriticalAssets(): Promise<void> {
  const imagePromises = CRITICAL_IMAGES.map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
      })
  );

  const fontPromise =
    typeof document !== "undefined" && document.fonts?.ready
      ? document.fonts.ready.then(() => undefined).catch(() => undefined)
      : Promise.resolve();

  return Promise.all([...imagePromises, fontPromise]).then(() => undefined);
}

function buildWavyArcPath(
  cx: number,
  cy: number,
  radius: number,
  amplitude: number,
  waves: number,
  phase: number,
  progress: number
): string {
  if (progress <= 0.2) return "";
  const startAngle = -Math.PI / 2;
  const sweep = (Math.min(100, progress) / 100) * Math.PI * 2;
  const steps = Math.max(8, Math.ceil((sweep / (Math.PI * 2)) * 160));
  const points: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = startAngle + t * sweep;
    const r = radius + amplitude * Math.sin(waves * angle - phase);
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    points.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
  }

  return points.join(" ");
}

function buildTrackArcPath(
  cx: number,
  cy: number,
  radius: number,
  progress: number
): string {
  if (progress >= 99) return "";
  const startAngle = -Math.PI / 2;
  const sweep = (Math.max(0, progress) / 100) * Math.PI * 2;
  const gap = progress > 0.2 ? 0.14 : 0;
  const trackStart = startAngle + sweep + gap;
  const trackEnd = startAngle + Math.PI * 2 - gap;
  const trackSweep = trackEnd - trackStart;

  if (trackSweep <= 0.05) return "";
  if (trackSweep >= Math.PI * 2 - 0.01) {
    return `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius}`;
  }

  const x1 = cx + radius * Math.cos(trackStart);
  const y1 = cy + radius * Math.sin(trackStart);
  const x2 = cx + radius * Math.cos(trackEnd);
  const y2 = cy + radius * Math.sin(trackEnd);
  const largeArc = trackSweep > Math.PI ? 1 : 0;

  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function buildLiquidCirclePath(
  cx: number,
  cy: number,
  radius: number,
  phase: number,
  amplitude: number,
  segments = 144
): string {
  if (radius <= 0.1) return "";

  const points: Array<{ x: number; y: number }> = new Array(segments);
  const step = (Math.PI * 2) / segments;

  for (let i = 0; i < segments; i++) {
    const theta = i * step;
    const w1 = Math.sin(theta * 3 + phase * 1.15);
    const w2 = Math.sin(theta * 5 - phase * 1.65 + 1.3) * 0.6;
    const w3 = Math.sin(theta * 8 + phase * 2.25 + 2.7) * 0.35;
    const w4 = Math.sin(theta * 11 - phase * 1.4 + 0.8) * 0.2;
    const offset = (amplitude * (w1 + w2 + w3 + w4)) / 2.15;
    const r = Math.max(0.5, radius + offset);

    points[i] = {
      x: cx + r * Math.cos(theta),
      y: cy + r * Math.sin(theta),
    };
  }

  // Smooth closed quadratic spline through segment midpoints
  const last = points[segments - 1];
  const first = points[0];
  let d = `M ${((last.x + first.x) * 0.5).toFixed(2)} ${((last.y + first.y) * 0.5).toFixed(2)}`;

  for (let i = 0; i < segments; i++) {
    const curr = points[i];
    const next = points[(i + 1) % segments];
    const mx = (curr.x + next.x) * 0.5;
    const my = (curr.y + next.y) * 0.5;
    d += ` Q ${curr.x.toFixed(2)} ${curr.y.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
  }

  return `${d} Z`;
}

export function PlayStorePreloader({
  children,
}: {
  children: React.ReactNode;
}) {
  const [status, setStatus] = useState<PreloaderState>("idle");
  const [progress, setProgress] = useState(0);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [visitorCount, setVisitorCount] = useState<number | null>(null);
  const [isLoadingVisitors, setIsLoadingVisitors] = useState(true);
  const visitorTextRef = useRef<HTMLSpanElement>(null);

  const rawId = useId().replace(/:/g, "");
  const maskId = `liquid-reveal-mask-${rawId}`;
  const featherId = `liquid-reveal-feather-${rawId}`;

  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const trackPathRef = useRef<SVGPathElement>(null);
  const wavePathRef = useRef<SVGPathElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const maskSvgRef = useRef<SVGSVGElement>(null);
  const maskRectRef = useRef<SVGRectElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);
  const rippleSvgRef = useRef<SVGSVGElement>(null);
  const ripple1Ref = useRef<SVGPathElement>(null);
  const ripple2Ref = useRef<SVGPathElement>(null);
  const ripple3Ref = useRef<SVGPathElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressObjRef = useRef({ value: 0 });
  const visitorTweenObjRef = useRef({ value: 0 });
  const visitorTweenRef = useRef<gsap.core.Tween | null>(null);
  const installTlRef = useRef<gsap.core.Timeline | null>(null);
  const exitTlRef = useRef<gsap.core.Timeline | null>(null);
  const waveRafRef = useRef<number>(0);
  const revealRafRef = useRef<number>(0);
  const isOpeningRef = useRef(false);

  const ringSize = 104;
  const center = ringSize / 2;
  const radius = 44;

  // Check sessionStorage on mount so we don't repeat in the same browser session
  useEffect(() => {
    let alreadyInstalled = false;
    try {
      alreadyInstalled = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadyInstalled = false;
    }

    const id = window.setTimeout(() => {
      if (alreadyInstalled) {
        setStatus("opened");
        if (contentRef.current) {
          contentRef.current.style.opacity = "1";
        }
      }
      setSessionChecked(true);
    }, 0);

    return () => window.clearTimeout(id);
  }, []);

  // Lock page scrolling while preloader is visible
  useEffect(() => {
    if (status === "opened") {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [status]);

  // Register/fetch unique visitor immediately on load (even if preloader is skipped)
  useEffect(() => {
    let cancelled = false;

    void registerOrFetchVisitorOnce().then((count) => {
      if (cancelled) return;
      setVisitorCount(count);
      setIsLoadingVisitors(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Periodically refresh visitor count while the preloader is visible
  useEffect(() => {
    if (status === "opened") return;

    const controller = new AbortController();
    const intervalId = window.setInterval(() => {
      void fetchVisitorCount(controller.signal).then((count) => {
        if (!controller.signal.aborted && count !== null) {
          setVisitorCount(count);
          setIsLoadingVisitors(false);
        }
      });
    }, VISITOR_REFRESH_INTERVAL_MS);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, [status]);

  // Smooth count-up animation for Total Visitors
  useEffect(() => {
    if (visitorCount === null) return;

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    visitorTweenRef.current?.kill();

    if (reducedMotion) {
      visitorTweenObjRef.current.value = visitorCount;
      const frameId = requestAnimationFrame(() => {
        if (visitorTextRef.current) {
          visitorTextRef.current.textContent = visitorCount.toLocaleString("en-US");
        }
      });
      return () => cancelAnimationFrame(frameId);
    }

    let lastRendered = -1;
    visitorTweenRef.current = gsap.to(visitorTweenObjRef.current, {
      value: visitorCount,
      duration: 0.9,
      ease: "power2.out",
      onUpdate: () => {
        const rounded = Math.round(visitorTweenObjRef.current.value);
        if (rounded !== lastRendered) {
          lastRendered = rounded;
          if (visitorTextRef.current) {
            visitorTextRef.current.textContent = rounded.toLocaleString("en-US");
          }
        }
      },
    });

    return () => {
      visitorTweenRef.current?.kill();
    };
  }, [visitorCount]);

  // Cleanup all GSAP animations and wave RAF on unmount
  useEffect(() => {
    return () => {
      visitorTweenRef.current?.kill();
      visitorTweenRef.current = null;
      installTlRef.current?.kill();
      installTlRef.current = null;
      exitTlRef.current?.kill();
      exitTlRef.current = null;
      if (waveRafRef.current) {
        cancelAnimationFrame(waveRafRef.current);
      }
      if (revealRafRef.current) {
        cancelAnimationFrame(revealRafRef.current);
      }
    };
  }, []);

  // Continuously animate sinusoidal wave along the circular path while installing
  useEffect(() => {
    if (status !== "installing") {
      if (waveRafRef.current) {
        cancelAnimationFrame(waveRafRef.current);
        waveRafRef.current = 0;
      }
      return;
    }

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let phase = 0;
    let lastTime = performance.now();

    const animateWave = (now: number) => {
      if (document.hidden) {
        waveRafRef.current = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!reducedMotion) {
        phase += dt * 5;
      }

      const currentProgress = progressObjRef.current.value;
      if (wavePathRef.current) {
        wavePathRef.current.setAttribute(
          "d",
          buildWavyArcPath(
            center,
            center,
            radius,
            reducedMotion ? 1.5 : 2.6,
            10,
            phase,
            currentProgress
          )
        );
      }
      if (trackPathRef.current) {
        trackPathRef.current.setAttribute(
          "d",
          buildTrackArcPath(center, center, radius, currentProgress)
        );
      }

      waveRafRef.current = requestAnimationFrame(animateWave);
    };

    const handleWaveVisibility = () => {
      if (!document.hidden && !waveRafRef.current && status === "installing") {
        lastTime = performance.now();
        waveRafRef.current = requestAnimationFrame(animateWave);
      }
    };

    document.addEventListener("visibilitychange", handleWaveVisibility);
    waveRafRef.current = requestAnimationFrame(animateWave);

    return () => {
      document.removeEventListener("visibilitychange", handleWaveVisibility);
      if (waveRafRef.current) {
        cancelAnimationFrame(waveRafRef.current);
        waveRafRef.current = 0;
      }
    };
  }, [center, radius, status]);

  const handleInstall = useCallback(() => {
    if (status !== "idle") return;
    setStatus("installing");
    setProgress(0);
    progressObjRef.current.value = 0;

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    void preloadCriticalAssets();

    if (ringRef.current) {
      gsap.set(ringRef.current, { opacity: 1 });
    }

    // Shrink SS logo smoothly from 88x88 to 50x50 over 400ms
    if (logoRef.current) {
      gsap.to(logoRef.current, {
        width: 50,
        height: 50,
        borderRadius: 14,
        fontSize: "1.125rem",
        duration: reducedMotion ? 0.05 : 0.4,
        ease: "power2.inOut",
      });
    }

    const updateProgressUI = () => {
      setProgress(Math.round(progressObjRef.current.value));
    };

    const completeInstall = () => {
      setProgress(100);
      if (wavePathRef.current) {
        wavePathRef.current.setAttribute(
          "d",
          buildWavyArcPath(center, center, radius, 2.2, 10, 0, 100)
        );
      }
      if (trackPathRef.current) {
        trackPathRef.current.setAttribute("d", "");
      }
      setStatus("ready");

      if (ringRef.current) {
        gsap.to(ringRef.current, {
          opacity: 0,
          duration: reducedMotion ? 0.1 : 0.4,
          ease: "power2.out",
        });
      }

      // Restore SS logo smoothly back to 88x88
      if (logoRef.current) {
        gsap.to(logoRef.current, {
          width: 88,
          height: 88,
          borderRadius: 22,
          fontSize: "1.875rem",
          duration: reducedMotion ? 0.1 : 0.4,
          ease: "power2.out",
        });
      }
    };

    if (reducedMotion) {
      const tl = gsap.timeline({ onComplete: completeInstall });
      tl.to(progressObjRef.current, {
        value: 100,
        duration: 2.0,
        ease: "power1.inOut",
        onUpdate: updateProgressUI,
      });
      installTlRef.current = tl;
      return;
    }

    // Realistic variable-speed Play Store installation (~9s total)
    const tl = gsap.timeline({ onComplete: completeInstall });
    tl.to(progressObjRef.current, {
      value: 14,
      duration: 1.1,
      ease: "power2.out",
      onUpdate: updateProgressUI,
    })
      .to(progressObjRef.current, {
        value: 31,
        duration: 1.8,
        ease: "power1.inOut",
        onUpdate: updateProgressUI,
      })
      .to(progressObjRef.current, {
        value: 58,
        duration: 2.1,
        ease: "power2.inOut",
        onUpdate: updateProgressUI,
      })
      .to(progressObjRef.current, {
        value: 79,
        duration: 1.9,
        ease: "power1.out",
        onUpdate: updateProgressUI,
      })
      .to(progressObjRef.current, {
        value: 93,
        duration: 1.3,
        ease: "power1.inOut",
        onUpdate: updateProgressUI,
      })
      .to(progressObjRef.current, {
        value: 100,
        duration: 0.8,
        ease: "power3.out",
        onUpdate: updateProgressUI,
      });

    installTlRef.current = tl;
  }, [center, radius, status]);

  const handleOpen = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      if (status !== "ready" || isOpeningRef.current) return;
      isOpeningRef.current = true;

      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors in restricted contexts
      }

      const reducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

      if (reducedMotion) {
        isOpeningRef.current = false;
        setStatus("opened");
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // Use exact pointer click coordinates, or Open button center for keyboard activation
      let cx = event.clientX;
      let cy = event.clientY;
      if (cx === 0 && cy === 0 && event.detail === 0) {
        const rect =
          openButtonRef.current?.getBoundingClientRect() ??
          event.currentTarget.getBoundingClientRect();
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
      }

      const maxRadius =
        Math.max(
          Math.hypot(cx, cy),
          Math.hypot(vw - cx, cy),
          Math.hypot(cx, vh - cy),
          Math.hypot(vw - cx, vh - cy)
        ) + 36;

      if (maskSvgRef.current) {
        maskSvgRef.current.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
      }
      if (maskRectRef.current) {
        maskRectRef.current.setAttribute("width", String(vw));
        maskRectRef.current.setAttribute("height", String(vh));
      }
      if (rippleSvgRef.current) {
        rippleSvgRef.current.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
        rippleSvgRef.current.style.opacity = "1";
      }

      if (overlayRef.current) {
        overlayRef.current.style.maskImage = `url(#${maskId})`;
        overlayRef.current.style.webkitMaskImage = `url(#${maskId})`;
        overlayRef.current.style.maskRepeat = "no-repeat";
        overlayRef.current.style.webkitMaskRepeat = "no-repeat";
        overlayRef.current.style.maskSize = "100% 100%";
        overlayRef.current.style.webkitMaskSize = "100% 100%";
      }

      const revealState = { progress: 0 };
      let phase = 0;
      let lastTime = performance.now();

      const updateLiquidFrame = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        phase += dt * 2.4;

        const p = revealState.progress;
        const radius = 3 + (maxRadius - 3) * p;
        const amplitude = 12 * Math.min(1, radius / 42) * (1 - p * 0.7);

        if (maskPathRef.current) {
          maskPathRef.current.setAttribute(
            "d",
            buildLiquidCirclePath(cx, cy, radius, phase, amplitude)
          );
        }

        const fade = Math.max(0, 1 - p * 0.94);
        if (ripple1Ref.current) {
          const r1 = radius * 0.91;
          ripple1Ref.current.setAttribute(
            "d",
            r1 > 6
              ? buildLiquidCirclePath(cx, cy, r1, phase - 0.55, amplitude * 0.75)
              : ""
          );
          ripple1Ref.current.setAttribute("stroke-opacity", (0.15 * fade).toFixed(3));
        }
        if (ripple2Ref.current) {
          const r2 = radius * 0.81;
          ripple2Ref.current.setAttribute(
            "d",
            r2 > 10
              ? buildLiquidCirclePath(cx, cy, r2, phase - 1.15, amplitude * 0.55)
              : ""
          );
          ripple2Ref.current.setAttribute("stroke-opacity", (0.095 * fade).toFixed(3));
        }
        if (ripple3Ref.current) {
          const r3 = radius * 0.7;
          ripple3Ref.current.setAttribute(
            "d",
            r3 > 14
              ? buildLiquidCirclePath(cx, cy, r3, phase - 1.8, amplitude * 0.4)
              : ""
          );
          ripple3Ref.current.setAttribute("stroke-opacity", (0.055 * fade).toFixed(3));
        }

        if (isOpeningRef.current) {
          revealRafRef.current = requestAnimationFrame(updateLiquidFrame);
        }
      };

      updateLiquidFrame(lastTime);

      const tl = gsap.timeline({
        onComplete: () => {
          isOpeningRef.current = false;
          if (revealRafRef.current) {
            cancelAnimationFrame(revealRafRef.current);
            revealRafRef.current = 0;
          }
          if (overlayRef.current) {
            overlayRef.current.style.maskImage = "";
            overlayRef.current.style.webkitMaskImage = "";
          }
          if (rippleSvgRef.current) {
            rippleSvgRef.current.style.opacity = "0";
          }
          exitTlRef.current = null;
          installTlRef.current = null;
          visitorTweenRef.current = null;
          setStatus("opened");
        },
      });

      tl.to(revealState, {
        progress: 1,
        duration: 1.9,
        ease: "power2.inOut",
      });

      exitTlRef.current = tl;
    },
    [maskId, status]
  );

  const isVisible = status !== "opened";
  const { resolvedTheme } = useTheme();

  return (
    <>
      {isVisible && (
        <>
          <svg
            ref={maskSvgRef}
            className="pointer-events-none fixed inset-0 h-0 w-0"
            aria-hidden="true"
          >
            <defs>
              <filter id={featherId} x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="1.5" />
              </filter>
              <mask
                id={maskId}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="100%"
                height="100%"
              >
                <rect ref={maskRectRef} x="0" y="0" width="100%" height="100%" fill="white" />
                <path ref={maskPathRef} d="" fill="black" filter={`url(#${featherId})`} />
              </mask>
            </defs>
          </svg>

          <svg
            ref={rippleSvgRef}
            className="pointer-events-none fixed inset-0 z-[10000] h-full w-full opacity-0"
            aria-hidden="true"
          >
            <path
              ref={ripple1Ref}
              d=""
              fill="none"
              className="stroke-[#2563EB] dark:stroke-[#93C5FD]"
              strokeWidth="1.25"
              strokeOpacity="0"
            />
            <path
              ref={ripple2Ref}
              d=""
              fill="none"
              className="stroke-[#2563EB] dark:stroke-[#93C5FD]"
              strokeWidth="1"
              strokeOpacity="0"
            />
            <path
              ref={ripple3Ref}
              d=""
              fill="none"
              className="stroke-[#2563EB] dark:stroke-[#93C5FD]"
              strokeWidth="0.75"
              strokeOpacity="0"
            />
          </svg>

          <div
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio installer"
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[linear-gradient(to_bottom,#93C5FD_0%,#BFDBFE_25%,#DBEAFE_50%,#EFF6FF_75%,#FFFFFF_100%)] dark:bg-none dark:bg-[#000000] px-6 transition-colors"
          >
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <GradientASCII
                colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
                shape="horizon"
                characters=" =+xX0S8#@"
                cellSize={18}
                density={0.8}
                glyphOpacity={resolvedTheme === "light" ? 0.22 : 0.85}
                gradientOpacity={resolvedTheme === "light" ? 0 : 0.9}
                glow={resolvedTheme === "light" ? 0 : 0.2}
                grain={resolvedTheme === "light" ? 0 : 0.08}
                glyphColor={resolvedTheme === "light" ? "#1E40AF" : undefined}
                centerFade={resolvedTheme === "light" ? 0.6 : 0}
                lightMode={resolvedTheme === "light"}
              />
            </div>

          <div
            ref={cardRef}
            className={`relative z-10 w-full max-w-[380px] flex flex-col transition-opacity duration-150 ${
              sessionChecked ? "opacity-100" : "opacity-0"
            }`}
          >
            {/* Top row: Logo + Title/Subtitle */}
            <div className="flex items-center gap-5">
              {/* Left side: 88x88 SS logo + 104x104 SVG wavy progress ring */}
              <div className="relative -ml-2 flex h-[104px] w-[104px] shrink-0 items-center justify-center">
                <svg
                  ref={ringRef}
                  viewBox="0 0 104 104"
                  className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
                    status === "installing" ? "opacity-100" : "opacity-0"
                  }`}
                  aria-hidden="true"
                >
                  <path
                    ref={trackPathRef}
                    d=""
                    fill="none"
                    stroke="#164777"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    ref={wavePathRef}
                    d=""
                    fill="none"
                    stroke="#93C5FD"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div
                  ref={logoRef}
                  className="flex h-[88px] w-[88px] items-center justify-center rounded-[22px] bg-[#2563EB] text-3xl font-bold tracking-tight text-white select-none"
                >
                  SS
                </div>
              </div>

              {/* Right side: Title + Blue Portfolio/Progress + Secondary line */}
              <div className="flex min-w-0 flex-col items-start">
                <h1 className="font-sans text-2xl sm:text-[26px] font-semibold leading-tight tracking-tight text-[#0F1F46] dark:text-white">
                  Sujal Shah
                </h1>

                <p
                  aria-live="polite"
                  className="mt-1 font-sans text-sm font-medium text-[#1E3A8A] dark:text-[#60A5FA] tabular-nums"
                >
                  {status === "installing" ? `${progress}%` : "Portfolio"}
                </p>

                <p className="mt-0.5 font-sans text-xs text-[#334155] dark:text-white/55">
                  Full-Stack Developer • Gandhinagar
                </p>
              </div>
            </div>

            {/* Middle row: Statistics bar */}
            <div className="mt-5 flex items-center justify-between gap-2 font-sans">
              <div className="flex flex-1 flex-col items-center text-center">
                <div className="flex items-center gap-1.5 text-md font-semibold text-[#0F172A] dark:text-white tabular-nums">
                  {isLoadingVisitors ? (
                    <span
                      className="inline-block h-4 w-8 animate-pulse rounded bg-[#94A3B8]/30 dark:bg-white/15"
                      aria-label="Loading visitors"
                    />
                  ) : visitorCount === null ? (
                    <span>—</span>
                  ) : (
                    <span ref={visitorTextRef}>
                      {(visitorCount ?? 0).toLocaleString("en-US")}
                    </span>
                  )}
                  <Users
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#1D4ED8] dark:text-[#2563EB]"
                    aria-hidden="true"
                  />
                </div>
                <span className="mt-1 text-lg font-heading text-[#334155] dark:text-white/55">
                  Visitors
                </span>
              </div>

              <span
                className="h-7 w-px shrink-0 bg-[#94A3B8]/40 dark:bg-white/15"
                aria-hidden="true"
              />

              <a
                href="/Sujal-Shah-Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-1 cursor-pointer flex-col items-center rounded-lg px-2 py-1.5 -my-1.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1E3A8A]/[0.05] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] dark:hover:bg-white/[0.06]"
              >
                <div className="flex items-center gap-1.5 text-md font-semibold text-[#0F172A] dark:text-white">
                  <FileText
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#1D4ED8] dark:text-[#2563EB] transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </div>
                <span className="mt-1 font-heading text-lg text-[#334155] transition-colors duration-200 group-hover:text-[#0F172A] dark:text-white/55 dark:group-hover:text-white/80">
                 Resume
                </span>
              </a>

              <span
                className="h-7 w-px shrink-0 bg-[#94A3B8]/40 dark:bg-white/15"
                aria-hidden="true"
              />

              <div className="flex flex-1 flex-col items-center text-center">
                <div className="flex items-center gap-1.5 text-md font-semibold text-[#0F172A] dark:text-white">
                  <Briefcase
                    size={20}
                    strokeWidth={1.8}
                    className="shrink-0 text-[#1D4ED8] dark:text-[#2563EB]"
                    aria-hidden="true"
                  />
                  <span>6 Months</span>
                </div>
                <span className="mt-1 font-heading text-lg text-[#334155] dark:text-white/55">
                  Experience
                </span>
              </div>
            </div>

            {/* Bottom row: Full-width pill button */}
            <button
              ref={openButtonRef}
              type="button"
              disabled={status === "installing"}
              onClick={status === "ready" ? handleOpen : handleInstall}
              className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-2.5 font-sans text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                status === "installing"
                  ? "cursor-not-allowed bg-black/10 text-black/50 dark:bg-[#27272a] dark:text-white/60"
                  : "cursor-pointer bg-[#2563EB] text-white hover:bg-[#1d4ed8] active:scale-[0.99]"
              }`}
            >
              {status === "idle" && "Install"}
              {status === "installing" && "Installing..."}
              {status === "ready" && "Open"}
            </button>
          </div>
        </div>
        </>
      )}

      <PreloaderStageContext.Provider value={status}>
        <VisitorCountContext.Provider value={visitorCount}>
          <div
            ref={contentRef}
            style={{ opacity: 1 }}
          >
            {children}
          </div>
        </VisitorCountContext.Provider>
      </PreloaderStageContext.Provider>
    </>
  );
}
