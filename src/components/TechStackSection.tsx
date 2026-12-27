"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useScrollReveal } from "@/components/ScrollReveal";

type Category =
  | "All"
  | "Languages"
  | "Frontend"
  | "Backend & DB"
  | "AI & Vision"
  | "Tools";

interface TechItem {
  name: string;
  category: Exclude<Category, "All">;
  frequency: number;
  icon: React.ReactNode;
}

const CATEGORIES: Category[] = [
  "All",
  "Languages",
  "Frontend",
  "Backend & DB",
  "AI & Vision",
  "Tools",
];

function TechIcon({ src, darkSrc }: { src: string; darkSrc?: string }) {
  if (darkSrc) {
    return (
      <>
        <Image
          src={src}
          alt=""
          width={16}
          height={16}
          className="h-4 w-4 shrink-0 object-contain dark:hidden"
          aria-hidden="true"
        />
        <Image
          src={darkSrc}
          alt=""
          width={16}
          height={16}
          className="hidden h-4 w-4 shrink-0 object-contain dark:block"
          aria-hidden="true"
        />
      </>
    );
  }

  return (
    <Image
      src={src}
      alt=""
      width={16}
      height={16}
      className="h-4 w-4 shrink-0 object-contain"
      aria-hidden="true"
    />
  );
}

const TECH_ITEMS: TechItem[] = [
  {
    name: "JavaScript",
    category: "Languages",
    frequency: 220.0,
    icon: <TechIcon src="/javascript.svg" />,
  },
  {
    name: "TypeScript",
    category: "Languages",
    frequency: 246.94,
    icon: <TechIcon src="/typescript.svg" />,
  },
  {
    name: "Python",
    category: "Languages",
    frequency: 261.63,
    icon: <TechIcon src="/python.svg" />,
  },
  {
    name: "React",
    category: "Frontend",
    frequency: 293.66,
    icon: <TechIcon src="/react_light.svg" />,
  },
  {
    name: "Next.js",
    category: "Frontend",
    frequency: 329.63,
    icon: <TechIcon src="/cib--next-js.svg" darkSrc="/nextjs_icon_dark.svg" />,
  },
  {
    name: "Tailwind CSS",
    category: "Frontend",
    frequency: 349.23,
    icon: <TechIcon src="/tailwindcss.svg" />,
  },
  {
    name: "Node.js",
    category: "Backend & DB",
    frequency: 392.0,
    icon: <TechIcon src="/nodejs.svg" />,
  },
  {
    name: "Express.js",
    category: "Backend & DB",
    frequency: 440.0,
    icon: <TechIcon src="/expressjs.svg" darkSrc="/expressjs_dark.svg" />,
  },
  {
    name: "FastAPI",
    category: "Backend & DB",
    frequency: 493.88,
    icon: <TechIcon src="/fastapi.svg" />,
  },
  {
    name: "MongoDB",
    category: "Backend & DB",
    frequency: 523.25,
    icon: <TechIcon src="/mongodb-icon-light.svg" darkSrc="/mongodb-icon-dark.svg" />,
  },
  {
    name: "ChromaDB",
    category: "Backend & DB",
    frequency: 587.33,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="9.5" cy="12" r="5" fill="#FF6B35" opacity="0.85" />
        <circle cx="14.5" cy="12" r="5" fill="#3B82F6" opacity="0.85" />
        <circle cx="12" cy="9.5" r="3.5" fill="#FACC15" opacity="0.8" />
      </svg>
    ),
  },
  {
    name: "RAG",
    category: "AI & Vision",
    frequency: 659.25,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <rect x="3.5" y="4.5" width="7" height="6" rx="1.2" fill="none" stroke="#A855F7" strokeWidth="1.6" />
        <rect x="13.5" y="13.5" width="7" height="6" rx="1.2" fill="none" stroke="#38BDF8" strokeWidth="1.6" />
        <path
          d="M10.5 7.5h4.5a2 2 0 0 1 2 2v4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="7" cy="16.5" r="2.2" fill="#A855F7" />
      </svg>
    ),
  },
  {
    name: "Ollama",
    category: "AI & Vision",
    frequency: 698.46,
    icon: <TechIcon src="/ollama_light.svg" darkSrc="/ollama_dark.svg" />,
  },
  {
    name: "OpenCV",
    category: "AI & Vision",
    frequency: 783.99,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="6.8" r="3" fill="none" stroke="#EF4444" strokeWidth="2.1" />
        <circle cx="7.4" cy="15.2" r="3" fill="none" stroke="#22C55E" strokeWidth="2.1" />
        <circle cx="16.6" cy="15.2" r="3" fill="none" stroke="#3B82F6" strokeWidth="2.1" />
      </svg>
    ),
  },
  {
    name: "MediaPipe",
    category: "AI & Vision",
    frequency: 880.0,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path
          d="M5 17 9.5 8l4 6.5 2.8-4.5L19 17"
          fill="none"
          stroke="#06B6D4"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="5" cy="17" r="1.5" fill="#06B6D4" />
        <circle cx="9.5" cy="8" r="1.5" fill="#06B6D4" />
        <circle cx="13.5" cy="14.5" r="1.5" fill="#06B6D4" />
        <circle cx="19" cy="17" r="1.5" fill="#06B6D4" />
      </svg>
    ),
  },
  {
    name: "Three.js",
    category: "Frontend",
    frequency: 987.77,
    icon: <TechIcon src="/threejs-light.svg" darkSrc="/threejs-dark.svg" />,
  },
  {
    name: "GSAP",
    category: "Frontend",
    frequency: 1046.5,
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#0AE448" />
        <text
          x="12"
          y="14.8"
          textAnchor="middle"
          fontSize="7"
          fontWeight="800"
          fill="#052E16"
        >
          GS
        </text>
      </svg>
    ),
  },
  {
    name: "Docker",
    category: "Tools",
    frequency: 1174.66,
    icon: <TechIcon src="/docker.svg" />,
  },
  {
    name: "Git & GitHub",
    category: "Tools",
    frequency: 1318.51,
    icon: <TechIcon src="/git.svg" />,
  },
  {
    name: "Postman",
    category: "Tools",
    frequency: 1396.91,
    icon: <TechIcon src="/postman.svg" />,
  },
];

export function TechStackSection() {
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const [isOpen, setIsOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useScrollReveal(headerRef, {
    selector: '[data-scroll-reveal="tech-header"]',
    stagger: 0.1,
  });

  useScrollReveal(badgesRef, {
    selector: '[data-scroll-reveal="tech-badge"]',
    stagger: 0.05,
    mobileStagger: 0.03,
    deps: [selectedCategory],
  });
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeGainRef = useRef<GainNode | null>(null);
  const lastToneTimeRef = useRef<number>(0);

  const getAudioContext = () => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return null;
      try {
        audioCtxRef.current = new AudioContextCtor();
      } catch {
        return null;
      }
    }
    return audioCtxRef.current;
  };

  const triggerTone = (ctx: AudioContext, frequency: number) => {
    const now = ctx.currentTime;
    if (now - lastToneTimeRef.current < 0.04) return;
    lastToneTimeRef.current = now;

    if (activeGainRef.current) {
      try {
        activeGainRef.current.gain.cancelScheduledValues(now);
        activeGainRef.current.gain.setTargetAtTime(0.0001, now, 0.008);
      } catch {
        // Ignore nodes that have already completed
      }
    }

    const masterGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);

    masterGain.gain.setValueAtTime(1, now);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    activeGainRef.current = masterGain;

    const intervals: [number, number][] = [
      [frequency, 0.055],
      [frequency * 1.5, 0.035],
    ];
    let remaining = intervals.length;

    intervals.forEach(([noteFreq, peak]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(noteFreq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(gain);
      gain.connect(filter);

      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
        remaining -= 1;
        if (remaining === 0) {
          if (activeGainRef.current === masterGain) {
            activeGainRef.current = null;
          }
          filter.disconnect();
          masterGain.disconnect();
        }
      };

      osc.start(now);
      osc.stop(now + 0.29);
    });
  };

  const playHoverTone = (frequency: number) => {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === "running") {
      triggerTone(ctx, frequency);
      return;
    }

    if (ctx.state === "suspended") {
      let stale = false;
      const timer = window.setTimeout(() => {
        stale = true;
      }, 60);
      ctx
        .resume()
        .then(() => {
          window.clearTimeout(timer);
          if (!stale && ctx.state === "running") {
            triggerTone(ctx, frequency);
          }
        })
        .catch(() => {
          window.clearTimeout(timer);
        });
    }
  };

  useEffect(() => {
    const unlockAudio = () => {
      const ctx = audioCtxRef.current;
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
    };
    window.addEventListener("pointerdown", unlockAudio, { passive: true });
    window.addEventListener("keydown", unlockAudio, { passive: true });

    const onPointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      document.removeEventListener("mousedown", onPointerDown);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const filteredItems =
    selectedCategory === "All"
      ? TECH_ITEMS
      : TECH_ITEMS.filter((item) => item.category === selectedCategory);

  return (
    <div id="tech-stack" className="mt-32">
      {/* Header row */}
      <div ref={headerRef} className="flex items-center justify-between gap-4">
        <div data-scroll-reveal="tech-header" className="flex items-center gap-2.5">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full">
            <Image
              src="/cricket-ball.jpg"
              alt=""
              width={36}
              height={36}
              className="h-full w-full scale-[1.12] object-cover"
              aria-hidden="true"
            />
          </div>
          <h2 className="font-title text-2xl sm:text-[36px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
            Tech Stack
          </h2>
          <span className="font-handwriting hidden sm:inline-block -rotate-6 -translate-y-2 ml-1 text-sm sm:text-base text-[#60A5FA]/85 select-none">
            ( hover to play )
          </span>
        </div>

        {/* Category Filter Dropdown */}
        <div ref={dropdownRef} data-scroll-reveal="tech-header" className="relative">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-black/[0.03] px-2.5 py-1.5 text-xs font-medium text-[#171717]/85 transition hover:border-black/30 hover:bg-black/5 dark:border-white/15 dark:bg-[#0c0e12] dark:text-white/85 dark:hover:border-white/30 dark:hover:bg-white/5"
          >
            <span>{selectedCategory}</span>
            <span className="inline-flex h-4 min-w-[18px] items-center justify-center rounded bg-black/10 px-1 text-[10px] font-semibold text-[#171717]/80 dark:bg-white/10 dark:text-white/80">
              {filteredItems.length}
            </span>
            <svg
              viewBox="0 0 20 20"
              className={`h-3.5 w-3.5 opacity-60 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {isOpen && (
            <div
              role="listbox"
              aria-label="Filter tech stack by category"
              className="absolute right-0 z-20 mt-1.5 w-40 overflow-hidden rounded-xl border border-black/15 bg-[#fafafa] p-1 shadow-xl dark:border-white/15 dark:bg-[#0e1015]"
            >
              {CATEGORIES.map((category) => {
                const count =
                  category === "All"
                    ? TECH_ITEMS.length
                    : TECH_ITEMS.filter((i) => i.category === category).length;
                const active = selectedCategory === category;

                return (
                  <button
                    key={category}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedCategory(category);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      active
                        ? "bg-black/10 font-medium  text-[#171717] dark:bg-white/12 dark:text-white"
                        : "text-black/70 hover:bg-black/5 hover:text-black dark:text-white/70 dark:hover:bg-white/5 dark:hover:text-white"
                    }`}
                  >
                    <span>{category}</span>
                    <span className="text-[10px] opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Tech badges grid */}
      <div ref={badgesRef} className="mt-5 flex flex-wrap gap-2">
        {filteredItems.map((tech) => (
          <div
            key={tech.name}
            data-scroll-reveal="tech-badge"
            data-cursor="pointer"
            onMouseEnter={() => playHoverTone(tech.frequency)}
            className="group inline-flex select-none items-center gap-2 rounded-xl border border-dashed border-black/15 bg-black/[0.03] px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-[#171717]/90 transition-all duration-200 hover:-translate-y-1 hover:scale-[1.04] hover:border-black/35 hover:bg-black/[0.06] hover:shadow-md dark:border-white/15 dark:bg-[#11100f] dark:text-[#ece8df] dark:hover:border-white/35 dark:hover:bg-[#1a1816] dark:hover:shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
          >
            <span className="transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
              {tech.icon}
            </span>
            <span className="text-20">{tech.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
