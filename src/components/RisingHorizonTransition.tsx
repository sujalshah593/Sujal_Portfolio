"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Scene } from "@/components/Scene";

gsap.registerPlugin(ScrollTrigger);

export type RisingHorizonTransitionProps = {
  /**
   * Optional next portfolio section rendered after the rising horizon hold.
   * Mark heading lines with `data-horizon-heading-line` and body blocks with
   * `data-horizon-content` to trigger the staggered reveal.
   */
  nextSection?: ReactNode;
};

const DOME_CURVE_PATH =
  "M -120 480 C 260 480, 420 120, 720 120 C 1020 120, 1180 480, 1560 480";
const DOME_BODY_PATH = `${DOME_CURVE_PATH} L 1560 3600 L -120 3600 Z`;

const COVER_PROGRESS = 0.58;

export function RisingHorizonTransition({ nextSection }: RisingHorizonTransitionProps) {
  const stageRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLDivElement>(null);

  const [isTemplePaused, setIsTemplePaused] = useState(false);
  const [isNextInteractive, setIsNextInteractive] = useState(false);
  const pausedRef = useRef(false);
  const interactiveRef = useRef(false);

  useEffect(() => {
    const stage = stageRef.current;
    const hero = heroRef.current;
    const horizon = horizonRef.current;
    const nextEl = nextRef.current;
    if (!stage || !hero || !horizon || !nextEl) return undefined;

    const updateStateFromProgress = (progress: number, reducedMotion: boolean) => {
      const pauseThreshold = reducedMotion ? 0.55 : COVER_PROGRESS;
      const shouldPause = progress >= pauseThreshold;
      if (pausedRef.current !== shouldPause) {
        pausedRef.current = shouldPause;
        setIsTemplePaused(shouldPause);
      }

      const shouldInteract = progress >= 0.68;
      if (interactiveRef.current !== shouldInteract) {
        interactiveRef.current = shouldInteract;
        setIsNextInteractive(shouldInteract);
      }
    };

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const headingLines = gsap.utils.toArray<HTMLElement>(
        nextEl.querySelectorAll("[data-horizon-heading-line]"),
      );
      const contentBlocks = gsap.utils.toArray<HTMLElement>(
        nextEl.querySelectorAll("[data-horizon-content]"),
      );

      gsap.set(horizon, {
        yPercent: 30,
        scaleY: 1.08,
        transformOrigin: "50% 0%",
        force3D: true,
      });
      gsap.set(nextEl, {
        opacity: 0,
        y: 28,
        force3D: true,
      });
      if (headingLines.length > 0) {
        gsap.set(headingLines, { opacity: 0, y: 20, force3D: true });
      }
      if (contentBlocks.length > 0) {
        gsap.set(contentBlocks, { opacity: 0, y: 16, force3D: true });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=230%",
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateStateFromProgress(self.progress, false),
        },
      });

      // 1-3: Dome rises from bottom, flattens slightly, glow exits top leaving #05070a
      tl.to(
        horizon,
        {
          yPercent: -20,
          scaleY: 0.62,
          ease: "power1.inOut",
          duration: 0.58,
        },
        0,
      );

      // 4: Hold dark #05070a screen briefly (0.58 -> 0.68)
      tl.to({}, { duration: 0.1 }, 0.58);

      // 5: Next section fades in and moves up slightly
      tl.to(
        nextEl,
        {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          duration: 0.22,
        },
        0.68,
      );

      if (headingLines.length > 0) {
        tl.to(
          headingLines,
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            duration: 0.16,
            stagger: 0.055,
          },
          0.72,
        );
      }

      if (contentBlocks.length > 0) {
        tl.to(
          contentBlocks,
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            duration: 0.16,
            stagger: 0.04,
          },
          headingLines.length > 0 ? 0.82 : 0.76,
        );
      }

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(horizon, { opacity: 0, yPercent: 120 });
      gsap.set(hero, { opacity: 1 });
      gsap.set(nextEl, { opacity: 0, y: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=140%",
          pin: true,
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateStateFromProgress(self.progress, true),
        },
      });

      tl.to(hero, { opacity: 0, ease: "none", duration: 0.5 }, 0);
      tl.to(nextEl, { opacity: 1, ease: "none", duration: 0.5 }, 0.5);

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={stageRef}
      className="rising-horizon-stage"
      aria-label="Portfolio opening and transition"
    >
      <div
        ref={heroRef}
        className={`rising-horizon__hero${isTemplePaused ? " is-covered" : ""}`}
        aria-hidden={isTemplePaused}
      >
        <Scene paused={isTemplePaused} />
      </div>

      <div
        ref={horizonRef}
        className="rising-horizon__horizon"
        aria-hidden="true"
      >
        <svg
          className="rising-horizon__svg"
          viewBox="0 0 1440 3600"
          preserveAspectRatio="none"
        >
          <defs>
            <filter
              id="horizon-blur-outer"
              x="-25%"
              y="-50%"
              width="150%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="48" />
            </filter>
            <filter
              id="horizon-blur-mid"
              x="-25%"
              y="-50%"
              width="150%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="26" />
            </filter>
            <filter
              id="horizon-blur-inner"
              x="-25%"
              y="-50%"
              width="150%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>

          {/* Outer-to-inner green glow layers above the dark dome body */}
          <path
            d={DOME_CURVE_PATH}
            fill="none"
            stroke="#064e2b"
            strokeWidth="180"
            strokeLinecap="round"
            filter="url(#horizon-blur-outer)"
            opacity="0.95"
          />
          <path
            d={DOME_CURVE_PATH}
            fill="none"
            stroke="#10b948"
            strokeWidth="106"
            strokeLinecap="round"
            filter="url(#horizon-blur-mid)"
            opacity="0.95"
          />
          <path
            d={DOME_CURVE_PATH}
            fill="none"
            stroke="#4ade80"
            strokeWidth="50"
            strokeLinecap="round"
            filter="url(#horizon-blur-inner)"
            opacity="0.92"
          />

          {/* Near-black body covering the temple scene */}
          <path d={DOME_BODY_PATH} fill="#000000" />
        </svg>
      </div>

      <div
        ref={nextRef}
        className="rising-horizon__next"
        data-horizon-next=""
        style={{ pointerEvents: isNextInteractive ? "auto" : "none" }}
      >
        {nextSection}
      </div>
    </section>
  );
}
