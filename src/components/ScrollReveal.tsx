"use client";

import { useEffect, useRef, type DependencyList, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePreloaderStage } from "@/components/PlayStorePreloader";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface ScrollRevealOptions {
  /** CSS selector for reveal targets inside the container (default: "[data-scroll-reveal]") */
  selector?: string;
  /** Stagger delay in seconds on desktop (default: 0.10) */
  stagger?: number;
  /** Stagger delay in seconds on mobile (default: stagger * 0.6) */
  mobileStagger?: number;
  /** Initial translateY distance in px on desktop (default: 24) */
  y?: number;
  /** Initial translateY distance in px on mobile (default: 16) */
  mobileY?: number;
  /** Animation duration in seconds (default: 0.65) */
  duration?: number;
  /** GSAP easing function (default: "power3.out") */
  ease?: string;
  /** ScrollTrigger start position (default: "top 85%") */
  start?: string;
  /** Whether reveal setup should run (default: true). Useful for async-loaded sections. */
  enabled?: boolean;
  /** Extra dependencies that should re-scan for newly mounted unrevealed elements. */
  deps?: DependencyList;
}

/**
 * Reusable GSAP ScrollTrigger.batch reveal hook.
 * Waits until the preloader & liquid ripple transition reach "opened",
 * respects prefers-reduced-motion, reduces motion on mobile,
 * and cleans up all GSAP contexts and ScrollTriggers on unmount.
 */
export function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  options: ScrollRevealOptions = {}
) {
  const preloaderStage = usePreloaderStage();
  const {
    selector = "[data-scroll-reveal]",
    stagger = 0.1,
    mobileStagger = Number((stagger * 0.6).toFixed(3)),
    y = 24,
    mobileY = 16,
    duration = 0.65,
    ease = "power3.out",
    start = "top 85%",
    enabled = true,
    deps = [],
  } = options;
  const depsKey = deps.map((d) => String(d)).join("|");

  useEffect(() => {
    if (preloaderStage !== "opened" || !enabled) return;

    const container = containerRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      const targets = gsap.utils.toArray<HTMLElement>(selector, container);
      if (targets.length === 0) return;

      targets.forEach((el) => {
        el.setAttribute("data-sr-revealed", "true");
      });
      gsap.set(targets, { clearProps: "transform,opacity" });
    });

    mm.add(
      {
        isDesktop: "(min-width: 640px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 639px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        const distance = isMobile ? mobileY : y;
        const staggerDelay = isMobile ? mobileStagger : stagger;

        const targets = gsap.utils
          .toArray<HTMLElement>(selector, container)
          .filter((el) => el.getAttribute("data-sr-revealed") !== "true");

        if (targets.length === 0) return;

        gsap.set(targets, {
          opacity: 0,
          y: distance,
          force3D: true,
        });

        ScrollTrigger.batch(targets, {
          start,
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration,
              stagger: staggerDelay,
              ease,
              overwrite: "auto",
              onComplete: () => {
                batch.forEach((el) => {
                  (el as HTMLElement).setAttribute("data-sr-revealed", "true");
                });
                // Clear inline transform/opacity so existing CSS hover transforms keep working
                gsap.set(batch, { clearProps: "transform,opacity" });
              },
            });
          },
        });

        ScrollTrigger.refresh();
      }
    );

    return () => {
      mm.revert();
    };
  }, [
    containerRef,
    preloaderStage,
    enabled,
    selector,
    stagger,
    mobileStagger,
    y,
    mobileY,
    duration,
    ease,
    start,
    depsKey,
  ]);
}

export interface ScrollRevealProps extends ScrollRevealOptions {
  children: ReactNode;
  className?: string;
}

/**
 * Optional wrapper component for sections/groups using `data-scroll-reveal` children.
 */
export function ScrollReveal({
  children,
  className,
  ...options
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollReveal(ref, options);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
