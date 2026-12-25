"use client";

import Image from "next/image";
import { useState } from "react";
import { ProjectCard, type ProjectItem } from "@/components/ProjectCard";

const PROJECTS: ProjectItem[] = [
  {
    title: "CrackAlgo",
    subtitle: "DSA Sheet Tracker & Coding Profile Dashboard",
    description:
      "A unified tech-interview prep platform that aggregates live stats from LeetCode, Codeforces & CodeChef.",
    href: "#crackalgo",
    status: "Live",
    techIcons: [
      { src: "/cib--next-js.svg", darkSrc: "/nextjs_icon_dark.svg", alt: "Next.js" },
      { src: "/react_light.svg", alt: "React" },
      { src: "/tailwindcss.svg", alt: "Tailwind CSS" },
    ],
    extraCount: 1,
    preview: (
      <div className="flex h-36 flex-col justify-between bg-[#09090b] p-3.5 text-left">
        <div className="flex items-center justify-between text-[8px] text-white/50">
          <span className="font-semibold text-white/80">CrackAlgo</span>
          <span className="rounded bg-[#f97316] px-1.5 py-0.5 text-[7px] font-semibold text-black">
            Start Prep
          </span>
        </div>
        <div className="my-auto text-center">
          <p className="text-[13px] font-bold leading-tight text-white">
            Stop collecting tabs.
          </p>
          <p className="text-[13px] font-bold leading-tight text-[#f97316]">
            Start closing rounds.
          </p>
          <div className="mx-auto mt-2 flex w-3/4 items-center justify-center gap-1.5">
            <span className="h-1.5 w-10 rounded-full bg-white/15" />
            <span className="h-1.5 w-6 rounded-full bg-[#f97316]/60" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5 border-t border-white/10 pt-2 text-[7px] text-white/60">
          <div className="rounded bg-white/5 px-1.5 py-1">LeetCode · 420</div>
          <div className="rounded bg-white/5 px-1.5 py-1">CodeChef · 3★</div>
          <div className="rounded bg-white/5 px-1.5 py-1">Streak · 45d</div>
        </div>
      </div>
    ),
  },
  {
    title: "Monetra",
    subtitle: "Food & Shopping Spends in One Dashboard",
    description:
      "A browser extension that brings spending from Swiggy, Zomato, Amazon, Flipkart, Blinkit, Zepto into one place.",
    href: "#monetra",
    status: "Live",
    techIcons: [
      { src: "/javascript.svg", alt: "JavaScript" },
      { src: "/react_light.svg", alt: "React" },
      { src: "/tailwindcss.svg", alt: "Tailwind CSS" },
    ],
    preview: (
      <div className="relative flex h-36 items-center justify-between overflow-hidden bg-gradient-to-br from-[#3f624d] via-[#4f7c5f] to-[#263f31] p-3.5 text-left">
        <div className="z-10 max-w-[55%]">
          <p className="text-[13px] font-bold leading-tight text-[#102016]">
            Your Money.
          </p>
          <p className="text-[13px] font-bold leading-tight text-[#102016]">
            Your Mantra.
          </p>
          <p className="mt-1.5 text-[7.5px] leading-snug text-[#102016]/75">
            Track food delivery &amp; quick-commerce orders automatically.
          </p>
          <span className="mt-2 inline-block rounded-full bg-[#102016] px-2 py-0.5 text-[7px] font-medium text-white">
            View dashboard
          </span>
        </div>
        <div className="z-10 w-[42%] rounded-lg bg-white p-2 text-[#111] shadow-lg">
          <p className="text-[7px] text-black/50">This week</p>
          <p className="text-sm font-bold tracking-tight">₹398</p>
          <div className="mt-1.5 flex items-end gap-1">
            <span className="h-3 w-2 rounded-sm bg-[#22c55e]/40" />
            <span className="h-5 w-2 rounded-sm bg-[#22c55e]/70" />
            <span className="h-7 w-2 rounded-sm bg-[#16a34a]" />
            <span className="h-4 w-2 rounded-sm bg-[#22c55e]/50" />
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Slipstream",
    subtitle: "Carry AI chats across ChatGPT, Claude & Gemini",
    description:
      "Seamless context handoff extension to transfer conversations and system prompts across major AI assistants.",
    href: "#slipstream",
    status: "Live",
    techIcons: [
      { src: "/typescript.svg", alt: "TypeScript" },
      { src: "/react_light.svg", alt: "React" },
      { src: "/python.svg", alt: "Python" },
    ],
    preview: (
      <div className="flex h-36 items-center justify-between gap-2 bg-[#0a0c10] p-3.5 text-left">
        <div className="max-w-[52%]">
          <p className="text-[11px] font-extrabold uppercase leading-[1.15] tracking-tight text-white">
            SWITCH MODELS
            <br />
            WITHOUT
            <br />
            <span className="text-[#38bdf8]">LOSING SPEED</span>
          </p>
          <span className="mt-2 inline-block rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[7px] text-white/75">
            1-click context sync
          </span>
        </div>
        <div className="flex w-[45%] flex-col gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] p-2 text-[7px] text-white/80">
          <div className="flex items-center justify-between">
            <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-300">ChatGPT</span>
            <span>→</span>
            <span className="rounded bg-amber-500/20 px-1 py-0.5 text-amber-300">Claude</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-4/5 rounded-full bg-[#38bdf8]" />
          </div>
          <span className="text-[6.5px] text-white/50">12 messages synced</span>
        </div>
      </div>
    ),
  },
  {
    title: "RefractAI",
    subtitle: "Prompt Optimizer for ChatGPT, Claude & Midjourney",
    description:
      "Refines rough ideas into structured, high-signal prompts with tone presets and instant one-click copy.",
    href: "#refractai",
    status: "Live",
    techIcons: [
      { src: "/cib--next-js.svg", darkSrc: "/nextjs_icon_dark.svg", alt: "Next.js" },
      { src: "/fastapi.svg", alt: "FastAPI" },
      { src: "/tailwindcss.svg", alt: "Tailwind CSS" },
    ],
    preview: (
      <div className="flex h-36 flex-col items-center justify-center bg-gradient-to-br from-[#7f1d1d] via-[#b91c1c] to-[#450a0a] p-3.5 text-center">
        <p className="font-title text-[14px] leading-tight text-white">
          RefractAI.
        </p>
        <p className="font-title text-[13px] italic leading-tight text-white/90">
          The prompt refinery.
        </p>
        <p className="mt-1.5 max-w-[80%] text-[7px] text-white/75">
          Turn messy thoughts into structured, production-ready prompts.
        </p>
        <span className="mt-2 rounded-full bg-black/40 px-2.5 py-0.5 text-[7px] font-medium text-white backdrop-blur-sm">
          Refine prompt →
        </span>
      </div>
    ),
  },
  {
    title: "GestureLab",
    subtitle: "Real-Time Hand Tracking & Air Canvas",
    description:
      "Computer-vision workspace built with OpenCV and MediaPipe for low-latency gesture control and air-drawing.",
    href: "#gesturelab",
    status: "Live",
    techIcons: [
      { src: "/python.svg", alt: "Python" },
      { src: "/typescript.svg", alt: "TypeScript" },
      { src: "/react_light.svg", alt: "React" },
    ],
    preview: (
      <div className="flex h-36 flex-col justify-between bg-[#0b1120] p-3.5 text-left">
        <div className="flex items-center justify-between text-[7.5px] text-cyan-300/80">
          <span>GestureLab · 60 FPS</span>
          <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[6.5px] text-cyan-300">
            Tracking Active
          </span>
        </div>
        <div className="my-auto flex items-center justify-center gap-3">
          <div className="h-12 w-12 rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-2">
            <div className="h-full w-full rounded-full border border-dashed border-cyan-300/60" />
          </div>
          <div>
            <p className="text-[12px] font-bold text-white">21 Landmarks</p>
            <p className="text-[7.5px] text-white/60">Pinch, swipe &amp; draw in mid-air</p>
          </div>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-3/4 rounded-full bg-cyan-400" />
        </div>
      </div>
    ),
  },
  {
    title: "DocuMind",
    subtitle: "Local RAG Assistant for PDFs & Codebases",
    description:
      "Privacy-first document Q&A powered by Ollama embeddings, ChromaDB vector search, and a FastAPI backend.",
    href: "#documind",
    status: "Live",
    techIcons: [
      { src: "/fastapi.svg", alt: "FastAPI" },
      { src: "/ollama_light.svg", darkSrc: "/ollama_dark.svg", alt: "Ollama" },
      { src: "/python.svg", alt: "Python" },
    ],
    preview: (
      <div className="flex h-36 flex-col justify-between bg-[#13111c] p-3.5 text-left">
        <div className="flex items-center justify-between text-[7.5px] text-purple-300/80">
          <span>DocuMind · Local RAG</span>
          <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[6.5px] text-purple-200">
            ChromaDB
          </span>
        </div>
        <div className="my-auto rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
          <p className="text-[8px] text-white/55">Ask anything about your docs…</p>
          <p className="mt-1 text-[10px] font-semibold text-white">
            Grounded answers with source citations.
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[7px] text-white/50">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>Running 100% offline via Ollama</span>
        </div>
      </div>
    ),
  },
];

export function ProjectsSection() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showAll, setShowAll] = useState(false);

  const visibleProjects = showAll ? PROJECTS : PROJECTS.slice(0, 4);

  return (
    <div id="projects" className="mt-28 pb-4">
      {/* Header row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Image
            src="/batsman_no_bg.png"
            alt=""
            width={40}
            height={40}
            className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 object-contain"
            aria-hidden="true"
          />
          <h2 className="font-title text-2xl sm:text-[40px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
            Projects
          </h2>
        </div>

        {/* View switcher */}
        <div className="flex items-center gap-1.5">
          {(
            [
              {
                id: "list" as const,
                label: "List",
                ariaLabel: "List view",
                icon: (
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
                  </svg>
                ),
              },
              {
                id: "grid" as const,
                label: "Grid",
                ariaLabel: "Grid view",
                icon: (
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <rect x="3" y="3" width="5.5" height="5.5" rx="1" />
                    <rect x="11.5" y="3" width="5.5" height="5.5" rx="1" />
                    <rect x="3" y="11.5" width="5.5" height="5.5" rx="1" />
                    <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1" />
                  </svg>
                ),
              },
            ]
          ).map(({ id, label, ariaLabel, icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              aria-label={ariaLabel}
              aria-pressed={view === id}
              className={`group relative inline-flex select-none items-center justify-center rounded-md p-1.5 transition ${
                view === id
                  ? "text-[#171717] dark:text-white"
                  : "text-black/35 hover:text-black/70 dark:text-white/35 dark:hover:text-white/75"
              }`}
            >
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-[#171717] px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-[#f3efe6] dark:text-[#171717]"
              >
                {label}
              </span>
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* Projects grid / list */}
      <div
        className={`mt-6 grid gap-x-6 gap-y-9 ${
          view === "grid" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {visibleProjects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>

      {/* Show all projects button */}
      {PROJECTS.length > 4 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="rounded-lg border border-black/15 bg-black/[0.03] px-4 py-2 text-xs sm:text-[13px] font-medium text-[#171717]/85 transition hover:border-black/30 hover:bg-black/5 dark:border-white/15 dark:bg-[#11100f] dark:text-white/85 dark:hover:border-white/30 dark:hover:bg-[#1a1816]"
          >
            {showAll ? "Show less" : "Show all projects"}
          </button>
        </div>
      )}
    </div>
  );
}
