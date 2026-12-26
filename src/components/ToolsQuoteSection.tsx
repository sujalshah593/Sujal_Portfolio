"use client";

import Image from "next/image";

interface ToolEntry {
  name: string;
  icon: React.ReactNode;
}

const TOOLS: ToolEntry[] = [
  {
    name: "VS Code",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M17.5 2.5 9.2 10.1 4.9 6.8 3 7.8v8.4l1.9 1 4.3-3.3 8.3 7.6 3.5-1.7V4.2l-3.5-1.7Zm0 4.6v9.8L11.7 12l5.8-4.9Z"
          fill="#007acc"
        />
      </svg>
    ),
  },
  {
    name: "GitHub",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 shrink-0 fill-[#171717] dark:fill-white"
        aria-hidden="true"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.18-.02-2.14-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    ),
  },
  {
    name: "Git",
    icon: (
      <Image
        src="/git.svg"
        alt=""
        width={24}
        height={24}
        className="h-6 w-6 object-contain"
        aria-hidden="true"
      />
    ),
  },
  {
    name: "Postman",
    icon: (
      <Image
        src="/postman.svg"
        alt=""
        width={24}
        height={24}
        className="h-6 w-6 object-contain"
        aria-hidden="true"
      />
    ),
  },
  {
    name: "Vercel",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0 fill-[#171717] dark:fill-white"
        aria-hidden="true"
      >
        <path d="M12 3 22 20H2L12 3Z" />
      </svg>
    ),
  },
  {
    name: "Chrome",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 shrink-0 fill-[#171717] dark:fill-white"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="3.6" />
        <path d="M12 2a10 10 0 0 0-8.66 5h6.16A4.98 4.98 0 0 1 12 7h9.54A10 10 0 0 0 12 2Zm-9.54 6.5A10 10 0 0 0 11 21.95l3.08-5.34A4.98 4.98 0 0 1 7.67 14.5L2.46 8.5Zm10.54 13.45A10 10 0 0 0 21.95 9H15.5a5 5 0 0 1-.82 6.86L13 21.95Z" />
      </svg>
    ),
  },
  {
    name: "Ollama",
    icon: (
      <>
        <Image
          src="/ollama_light.svg"
          alt=""
          width={24}
          height={24}
          className="h-6 w-6 object-contain dark:hidden"
          aria-hidden="true"
        />
        <Image
          src="/ollama_dark.svg"
          alt=""
          width={24}
          height={24}
          className="hidden h-6 w-6 object-contain dark:block"
          aria-hidden="true"
        />
      </>
    ),
  },
  {
    name: "LeetCode",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path
          d="M13.48 2.86a1.1 1.1 0 0 1 1.56 0 1.1 1.1 0 0 1 0 1.56L8.8 10.66a2.3 2.3 0 0 0 0 3.25l6.24 6.24a1.1 1.1 0 1 1-1.56 1.56l-6.24-6.24a4.5 4.5 0 0 1 0-6.37l6.24-6.24Zm-3.11 9.42a1.1 1.1 0 0 1 1.1-1.1h8.43a1.1 1.1 0 1 1 0 2.2h-8.43a1.1 1.1 0 0 1-1.1-1.1Z"
          fill="#f59e0b"
        />
        <path
          d="m15.2 6.1 2.2-2.2a1.1 1.1 0 0 1 1.56 1.56l-2.2 2.2a1.1 1.1 0 0 1-1.56-1.56Z"
          fill="#a3a3a3"
        />
      </svg>
    ),
  },
];

export function ToolsQuoteSection() {
  return (
    <section id="tools" className="mt-20 pb-20">
      {/* Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Image
            src="/cricket_kit_no_bg.png"
            alt=""
            width={56}
            height={56}
            className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 object-contain"
            aria-hidden="true"
          />
          <h2 className="font-title italic text-2xl sm:text-[38px] font-extrabold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
            Tools
          </h2>
        </div>
        <span className="text-xs sm:text-[13px] text-black/50 dark:text-white/50">
          What I make things in
        </span>
      </div>

      {/* Tools row */}
      <div className="mt-8 grid grid-cols-4 gap-x-4 gap-y-6 sm:grid-cols-8">
        {TOOLS.map((tool) => (
          <div
            key={tool.name}
            className="group flex flex-col items-center gap-2 text-center select-none"
          >
            <div className="flex h-7 w-7 items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110">
              {tool.icon}
            </div>
            <span className="text-[11px] sm:text-xs text-black/60 transition-colors group-hover:text-[#171717] dark:text-white/60 dark:group-hover:text-white">
              {tool.name}
            </span>
          </div>
        ))}
      </div>

      {/* Quote + Hanko stamp */}
      <div className="relative mt-20 px-2 sm:px-6">
        <span
          aria-hidden="true"
          className="font-serif font-extrabold text-4xl sm:text-5xl leading-none text-black/15 dark:text-white/15 select-none"
        >
          “
        </span>

        <blockquote className="mt-1 text-center font-bold font-quote">
          <p className="text-lg sm:text-[32px] leading-[1.1] text-[#171717] dark:text-[#f5f0e6]">
            “Life is not about winning every match; 
            <br/>it&apos;s about having the courage to walk onto <br/>the field again after every defeat.”
          </p>
          <p className="text-sm mt-3 sm:text-xl leading-relaxed text-black/65 dark:text-white/75">
            — because the greatest victories often<br/> begin with the hardest defeats.
          </p>
        </blockquote>

        {/* Signature */}
        <div
          aria-hidden="true"
          className="mt-4 flex justify-end pr-2 sm:pr-6"
        >
          <Image
            src="/signature-light.png"
            alt=""
            width={320}
            height={208}
            className="h-20 sm:h-28 w-auto object-contain mix-blend-multiply opacity-85 dark:hidden select-none"
          />
          <Image
            src="/signature-dark.png"
            alt=""
            width={320}
            height={208}
            className="hidden h-20 sm:h-28 w-auto object-contain mix-blend-screen opacity-90 dark:block select-none"
          />
        </div>
      </div>
    </section>
  );
}
