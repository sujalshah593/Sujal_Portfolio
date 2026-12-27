"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

interface OriginPoint {
  x: number;
  y: number;
}

interface PageTransitionContextValue {
  navigateWithTransition: (href: string, origin?: OriginPoint) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigateWithTransition: () => {},
});

export function usePageTransition(): PageTransitionContextValue {
  return useContext(PageTransitionContext);
}

/**
 * Subtle entrance animation for destination pages:
 * - Headings fade in with translateY(12px) over 400ms
 * - Descriptions follow immediately afterward
 * - Project cards stagger in by 60ms over 400ms
 */
export function usePageEntrance(containerRef: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      const headings = container.querySelectorAll<HTMLElement>('[data-page-enter="heading"]');
      const descriptions = container.querySelectorAll<HTMLElement>('[data-page-enter="description"]');
      const cards = container.querySelectorAll<HTMLElement>('[data-page-enter="card"]');

      const tl = gsap.timeline({
        defaults: {
          duration: 0.4,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      });

      if (headings.length > 0) {
        tl.fromTo(
          headings,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, stagger: 0.04 },
          0
        );
      }

      if (descriptions.length > 0) {
        tl.fromTo(
          descriptions,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, stagger: 0.04 },
          0.07
        );
      }

      if (cards.length > 0) {
        tl.fromTo(
          cards,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, stagger: 0.06 },
          0.12
        );
      }
    }, container);

    return () => {
      ctx.revert();
    };
  }, [containerRef]);
}

const TRANSITION_DURATION_MS = 720;
const TRANSITION_DURATION_S = TRANSITION_DURATION_MS / 1000;

function getMaxRevealRadius(x: number, y: number): number {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)));
}

function isReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function isLowPoweredMobile(): boolean {
  if (typeof window === "undefined") return false;
  const isSmall = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 8;
  return isSmall && cores <= 4;
}

/**
 * Generates an organic closed SVG path around (cx, cy) with subtle water-wave
 * perturbations along the circumference.
 */
function buildWaveRingPath(
  cx: number,
  cy: number,
  radius: number,
  phase: number,
  amplitude: number,
  points = 48
): string {
  if (radius <= 0.5) return "";
  const coords: { x: number; y: number }[] = [];
  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const wave =
      Math.sin(angle * 6 + phase) * amplitude * 0.65 +
      Math.cos(angle * 10 - phase * 1.35) * amplitude * 0.35;
    const r = Math.max(0, radius + wave);
    coords.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }

  let d = "";
  for (let i = 0; i < points; i++) {
    const curr = coords[i];
    const next = coords[(i + 1) % points];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    if (i === 0) {
      const prev = coords[points - 1];
      d += `M ${(prev.x + curr.x) / 2} ${(prev.y + curr.y) / 2} `;
    }
    d += `Q ${curr.x} ${curr.y} ${midX} ${midY} `;
  }
  return d + "Z";
}

function supportsViewTransitions(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof (document as Document & { startViewTransition?: unknown }).startViewTransition ===
      "function"
  );
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const isTransitioningRef = useRef(false);
  const pendingResolveRef = useRef<(() => void) | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const fallbackContainerRef = useRef<HTMLDivElement>(null);

  const rippleSvgRef = useRef<SVGSVGElement>(null);
  const rippleOuterRef = useRef<SVGPathElement>(null);
  const rippleInnerRef = useRef<SVGPathElement>(null);
  const rippleTweenRef = useRef<gsap.core.Tween | null>(null);

  const resolvePending = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    const resolve = pendingResolveRef.current;
    pendingResolveRef.current = null;
    if (resolve) {
      resolve();
    }
  }, []);

  // Resolve pending view transition once the new pathname has committed to the DOM
  useEffect(() => {
    if (!pendingResolveRef.current) return;
    const raf = window.requestAnimationFrame(() => {
      resolvePending();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname, resolvePending]);

  const stopRippleOverlay = useCallback(() => {
    rippleTweenRef.current?.kill();
    rippleTweenRef.current = null;
    if (rippleSvgRef.current) {
      rippleSvgRef.current.style.opacity = "0";
    }
    if (rippleOuterRef.current) {
      rippleOuterRef.current.setAttribute("d", "");
    }
    if (rippleInnerRef.current) {
      rippleInnerRef.current.setAttribute("d", "");
    }
  }, []);

  const playRippleOverlay = useCallback(
    (x: number, y: number, maxRadius: number) => {
      if (isLowPoweredMobile()) return;
      const svg = rippleSvgRef.current;
      const outer = rippleOuterRef.current;
      const inner = rippleInnerRef.current;
      if (!svg || !outer || !inner) return;

      rippleTweenRef.current?.kill();
      svg.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);
      svg.style.opacity = "1";

      const state = { progress: 0 };
      rippleTweenRef.current = gsap.to(state, {
        progress: 1,
        duration: TRANSITION_DURATION_S,
        ease: "power3.inOut",
        onUpdate: () => {
          const p = state.progress;
          const r = maxRadius * p;
          const amp = Math.sin(p * Math.PI) * 5.5;
          const phase = p * Math.PI * 3.2;

          outer.setAttribute("d", buildWaveRingPath(x, y, r, phase, amp, 44));
          outer.style.opacity = String(Math.max(0, (1 - p) * 0.42));

          const innerR = Math.max(0, r - 18 * p);
          inner.setAttribute(
            "d",
            buildWaveRingPath(x, y, innerR, -phase * 0.8, amp * 0.6, 40)
          );
          inner.style.opacity = String(Math.max(0, (1 - p) * 0.24));
        },
        onComplete: () => {
          stopRippleOverlay();
        },
      });
    },
    [stopRippleOverlay]
  );

  const runViewTransition = useCallback(
    (performNavigation: () => void, origin?: OriginPoint) => {
      if (isTransitioningRef.current) return;

      if (isReducedMotion()) {
        performNavigation();
        return;
      }

      if (!supportsViewTransitions()) {
        // Lightweight fade fallback for unsupported browsers
        isTransitioningRef.current = true;
        const container = fallbackContainerRef.current;
        if (container) {
          gsap.to(container, {
            opacity: 0.92,
            duration: 0.14,
            ease: "power2.out",
            onComplete: () => {
              performNavigation();
              gsap.fromTo(
                container,
                { opacity: 0.92 },
                {
                  opacity: 1,
                  duration: 0.28,
                  ease: "power3.inOut",
                  onComplete: () => {
                    isTransitioningRef.current = false;
                  },
                }
              );
            },
          });
        } else {
          performNavigation();
          isTransitioningRef.current = false;
        }
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const x = origin?.x ?? vw / 2;
      const y = origin?.y ?? vh / 2;
      const maxRadius = getMaxRevealRadius(x, y);

      const root = document.documentElement;
      root.style.setProperty("--pt-x", `${x}px`);
      root.style.setProperty("--pt-y", `${y}px`);
      root.style.setProperty("--pt-r", `${maxRadius}px`);
      root.classList.add("page-transitioning");
      isTransitioningRef.current = true;

      const doc = document as Document & {
        startViewTransition: (cb: () => Promise<void> | void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      const transition = doc.startViewTransition(() => {
        return new Promise<void>((resolve) => {
          pendingResolveRef.current = resolve;
          performNavigation();
          safetyTimerRef.current = window.setTimeout(() => {
            resolvePending();
          }, 1200);
        });
      });

      transition.ready
        .then(() => {
          playRippleOverlay(x, y, maxRadius);
        })
        .catch(() => {
          stopRippleOverlay();
        });

      transition.finished
        .catch(() => {})
        .finally(() => {
          root.classList.remove("page-transitioning");
          isTransitioningRef.current = false;
          stopRippleOverlay();
        });
    },
    [playRippleOverlay, resolvePending, stopRippleOverlay]
  );

  const navigateWithTransition = useCallback(
    (href: string, origin?: OriginPoint) => {
      if (typeof window === "undefined") return;

      const targetUrl = new URL(href, window.location.href);
      const currentUrl = new URL(window.location.href);

      // Skip same-page hash or identical route
      if (
        targetUrl.pathname === currentUrl.pathname &&
        targetUrl.search === currentUrl.search
      ) {
        if (targetUrl.hash) {
          const el = document.getElementById(targetUrl.hash.slice(1));
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }

      const recentPointer =
        lastPointerRef.current && Date.now() - lastPointerRef.current.time < 350
          ? { x: lastPointerRef.current.x, y: lastPointerRef.current.y }
          : undefined;

      const resolvedOrigin = origin ??
        recentPointer ?? {
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
        };

      runViewTransition(() => {
        router.push(targetUrl.pathname + targetUrl.search + targetUrl.hash);
      }, resolvedOrigin);
    },
    [router, runViewTransition]
  );

  // Intercept internal <a> / <Link> clicks globally + track pointer coordinates
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      lastPointerRef.current = {
        x: event.clientX,
        y: event.clientY,
        time: Date.now(),
      };
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      if (
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.getAttribute("rel")?.includes("external") ||
        anchor.dataset.noTransition === "true"
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      // Skip external origins
      if (url.origin !== window.location.origin) return;

      // Skip same-page anchor navigation
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      event.preventDefault();

      // Keyboard activation has detail === 0 -> originate from viewport center
      const origin =
        event.detail === 0
          ? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
          : { x: event.clientX, y: event.clientY };

      navigateWithTransition(url.pathname + url.search + url.hash, origin);
    };

    const handlePopState = () => {
      if (isTransitioningRef.current || isReducedMotion() || !supportsViewTransitions()) {
        return;
      }
      runViewTransition(() => {
        // Next.js App Router handles the popstate route update; we wait for pathname commit
      });
    };

    document.addEventListener("pointerdown", handlePointerDown, {
      capture: true,
      passive: true,
    });
    document.addEventListener("click", handleClick, { capture: true });
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, {
        capture: true,
      });
      document.removeEventListener("click", handleClick, { capture: true });
      window.removeEventListener("popstate", handlePopState);
      resolvePending();
      stopRippleOverlay();
      document.documentElement.classList.remove("page-transitioning");
    };
  }, [navigateWithTransition, resolvePending, runViewTransition, stopRippleOverlay]);

  return (
    <PageTransitionContext.Provider value={{ navigateWithTransition }}>
      <div ref={fallbackContainerRef} className="min-h-full flex flex-col flex-1">
        {children}
      </div>

      {/* Subtle organic water-ripple edge overlay during circular reveal */}
      <svg
        ref={rippleSvgRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-35 h-full w-full opacity-0"
      >
        <path
          ref={rippleOuterRef}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-black/20 dark:text-white/25"
        />
        <path
          ref={rippleInnerRef}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-black/10 dark:text-white/15"
        />
      </svg>
    </PageTransitionContext.Provider>
  );
}
