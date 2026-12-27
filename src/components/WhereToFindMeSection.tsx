"use client";

import Image from "next/image";
import { useRef } from "react";
import { useScrollReveal } from "@/components/ScrollReveal";

interface FindMeLink {
  name: string;
  handle: string;
  href: string;
  icon: React.ReactNode;
}

const LINKS: FindMeLink[] = [
  {
    name: "GitHub",
    handle: "sujalshah593",
    href: "https://github.com/sujalshah593",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 fill-[#171717] dark:fill-white"
        aria-hidden="true"
      >
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.18-.02-2.14-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    handle: "sujal-shah",
    href: "https://www.linkedin.com/in/sujal-shah13/",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <rect width="24" height="24" rx="4" fill="#0a66c2" />
        <path
          d="M7.2 9.8H4.6v9.6h2.6V9.8ZM5.9 5.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM19.4 13.7c0-2.6-1.4-4.1-3.5-4.1-1.6 0-2.4.9-2.8 1.5v-1.3h-2.5v9.6h2.6v-5.3c0-1.4.3-2.3 1.6-2.3 1.2 0 1.4 1 1.4 2.4v5.2h2.6v-5.7Z"
          fill="#ffffff"
        />
      </svg>
    ),
  },
  {
    name: "X",
    handle: "@sujalshah593",
    href: "https://x.com/Sujal_Shah0098",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 fill-[#171717] dark:fill-white"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export function WhereToFindMeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, { stagger: 0.1 });

  return (
    <section id="find-me" ref={sectionRef} className="mt-20 pb-4">
      {/* Header */}
      <div data-scroll-reveal="true" className="flex items-center gap-2.5">
        <Image
          src="/stadium_no_bg.webp"
          alt=""
          width={56}
          height={56}
          className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 object-contain"
          aria-hidden="true"
        />
        <h2 className="font-title italic text-2xl sm:text-[38px] font-extrabold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
          My Social Pavilion
        </h2>
      </div>

      {/* Links list */}
      <div className="mt-6 divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
        {LINKS.map((item) => (
          <a
            key={item.name}
            data-scroll-reveal="true"
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="pointer"
            className="group flex items-center gap-3 py-4 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5 text-sm sm:text-[15px] font-medium text-[#171717] dark:text-[#f5f0e6]">
              {item.icon}
              <span>{item.name}</span>
            </span>

            <span
              aria-hidden="true"
              className="flex-1 border-b border-dotted border-black/15 dark:border-white/15"
            />

            <span className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-black/55 transition-colors group-hover:text-[#171717] dark:text-white/55 dark:group-hover:text-white">
              <span>{item.handle}</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
