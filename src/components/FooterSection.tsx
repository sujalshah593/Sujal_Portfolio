"use client";

import Image from "next/image";
import { useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useVisitorCount } from "@/components/PlayStorePreloader";
import { useScrollReveal } from "@/components/ScrollReveal";
import {
  EmailIcon,
  GitHubIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/SocialIcons";

const NAV_LINKS = [
  { label: "Home", id: "" },
  { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" },
  { label: "Activity", id: "github-activity" },
  { label: "Problem solving", id: "find-me" },
  { label: "Tech stack", id: "tech-stack" },
  { label: "Resume", id: "education" },
];

const PROJECT_LINKS = [
  { label: "CrackAlgo", href: "#crackalgo" },
  { label: "Slipstream", href: "#slipstream" },
  { label: "Monetra", href: "#monetra" },
  { label: "RefractAI", href: "#refractai" },
];

const SOCIAL_LINKS = [
  {
    href: "https://github.com/sujalshah593",
    label: "GitHub",
    Icon: GitHubIcon,
    external: true,
  },
  {
    href: "https://linkedin.com/in/sujal-shah",
    label: "LinkedIn",
    Icon: LinkedInIcon,
    external: true,
  },
  {
    href: "https://x.com/sujalshah593",
    label: "X",
    Icon: XIcon,
    external: true,
  },
  {
    href: "mailto:hello@example.com",
    label: "Email",
    Icon: EmailIcon,
    external: false,
  },
];

function WaveCloud({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 180 180"
      className={`pointer-events-none h-40 w-40 sm:h-52 sm:w-52 select-none text-black/[0.06] dark:text-white/[0.07] ${
        flip ? "-scale-x-100" : ""
      }`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M0 78c28-2 52-18 68-36 10-12 28-14 40-3 10 9 10 24 1 34 15-4 28 5 30 19 2 14-9 27-23 28-12 1-23-7-26-18" />
      <path d="M0 94c34 2 62-12 80-32M0 108c40 6 72-8 92-28" />
      <path d="M112 96c0-7 6-12 13-11 6 1 10 7 8 13-2 5-8 8-13 6-4-2-5-6-3-9" />
      <path d="M72 46c-3-7 1-15 8-17 7-2 14 2 16 9 1 6-3 12-9 13-5 1-10-2-11-7" />
      <path d="M0 132l84 12-6 14-78-10M0 156l68 10-5 12-63-8" />
    </svg>
  );
}

const scrollToSection = (id: string) => {
  if (!id) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

function VisitorAvatars() {
  return (
    <div className="flex items-center -space-x-1.5" aria-hidden="true">
      {/* Avatar 1: Yellow hat */}
      <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] rounded-full ring-1 ring-[#fafafa] dark:ring-[#111113]">
        <circle cx="12" cy="12" r="12" fill="#ffd6dc" />
        <path d="M12 2a10 10 0 0 1 10 10v10H12V2Z" fill="#18181b" />
        <path d="M3 10c2-5 6-8 10-8s8 3 9 7l-19 1Z" fill="#facc15" />
        <circle cx="7.5" cy="13.5" r="2" fill="#ffffff" />
        <circle cx="7.2" cy="13.5" r="1" fill="#18181b" />
        <path d="M8.5 17.5q2 1.5 3.5 0" fill="#ef4444" />
      </svg>
      {/* Avatar 2: Dark hair + yellow clip */}
      <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] rounded-full ring-1 ring-[#fafafa] dark:ring-[#111113]">
        <circle cx="12" cy="12" r="12" fill="#f5c6a5" />
        <path d="M2 10C3 4 8 1 13 1c6 0 10 4 10 10v11H14V11c-4 0-8-1-12-1Z" fill="#1c1917" />
        <circle cx="16.5" cy="6.5" r="2" fill="#facc15" />
        <circle cx="7.5" cy="13.5" r="2" fill="#ffffff" />
        <circle cx="7.2" cy="13.5" r="1" fill="#18181b" />
        <path d="M8.5 17.5q2 1.5 3.5 0" fill="#ef4444" />
      </svg>
      {/* Avatar 3: Brown hair + glasses */}
      <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] rounded-full ring-1 ring-[#fafafa] dark:ring-[#111113]">
        <circle cx="12" cy="12" r="12" fill="#f3bfa3" />
        <path d="M2 11C3 4 8 1 13 1c6 0 10 4 10 10v11h-6V12c-4 0-9-1-15-1Z" fill="#7c4a3a" />
        <circle cx="7" cy="13.5" r="2.6" fill="#ffffff" stroke="#52525b" strokeWidth="1" />
        <circle cx="6.8" cy="13.5" r="1" fill="#18181b" />
        <circle cx="12.5" cy="13.5" r="2.4" fill="none" stroke="#52525b" strokeWidth="1" />
        <path d="M9.5 13.5h1" stroke="#52525b" strokeWidth="1" />
        <path d="M8 17.8q2 1.3 3.2 0" fill="#ef4444" />
      </svg>
      {/* Avatar 4: Blonde hair + blue eye */}
      <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] rounded-full ring-1 ring-[#fafafa] dark:ring-[#111113]">
        <circle cx="12" cy="12" r="12" fill="#ffd5d8" />
        <path d="M3 10C4 4 9 1 14 1c5 0 9 4 9 10v9h-5v-7c-4 0-9-1-15-3Z" fill="#ca8a04" />
        <circle cx="7.5" cy="13.5" r="2.2" fill="#ffffff" />
        <circle cx="7.2" cy="13.5" r="1.2" fill="#2563eb" />
        <path d="M8.5 17.5q2 1.5 3.5 0" fill="#ef4444" />
      </svg>
    </div>
  );
}

export function FooterSection() {
  const pathname = usePathname();
  const router = useRouter();
  const visitorCount = useVisitorCount();
  const footerRef = useRef<HTMLElement>(null);

  useScrollReveal(footerRef, { stagger: 0.1 });

  const handleNavClick = (id: string) => {
    if (pathname !== "/") {
      router.push(id ? `/#${id}` : "/");
      return;
    }
    scrollToSection(id);
  };

  return (
    <footer ref={footerRef} className="relative mt-2 overflow-hidden pb-28 pt-10 text-[#171717] dark:text-[#f5f0e6]">
      
      <div className="relative mx-auto max-w-[680px] px-4 text-center">
        <p data-scroll-reveal="true" className="text-xs sm:text-[13px] tracking-wide text-black/50 dark:text-white/50">
          have a project in mind?
        </p>

        <div className="mt-2 flex items-center justify-center gap-3 sm:gap-4">
          <h2 data-scroll-reveal="true" className="font-heading text-5xl sm:text-[100px] font-bold leading-[0.7] tracking-tight text-[#171717] dark:text-[#f5f0e6]">
            Let&apos;s{" "}
            <span className="font-title -mt-26 italic font-normal text-[#60A5FA] dark:text-[#60A5FA]">
              build a partnership
            </span>
          </h2>
          <Image
            data-scroll-reveal="true"
            src="/partnership-jerseys.webp"
            alt=""
            width={80}
            height={64}
            className="h-12 w-auto sm:h-22 shrink-0 object-contain"
            aria-hidden="true"
          />
        </div>

        <p data-scroll-reveal="true" className="mx-auto mt-5 max-w-md text-xs sm:text-sm leading-relaxed text-black/55 dark:text-white/55">
          Have a project in mind, an opportunity to share, or just want to talk cricket? I&apos;d love to hear from you.
        </p>

        <div className="mt-10 h-px w-full bg-black/10 dark:bg-white/10" />

        {/* Navigation links */}
        <nav
          data-scroll-reveal="true"
          aria-label="Footer navigation"
          className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs sm:text-[13px] text-black/55 dark:text-white/55"
        >
          {NAV_LINKS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="cursor-pointer transition hover:text-[#171717] dark:hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Project links */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-[13px] text-black/55 dark:text-white/55">
          {PROJECT_LINKS.map((project) => (
            <a
              key={project.label}
              href={project.href}
              className="transition hover:text-[#171717] dark:hover:text-white"
            >
              {project.label}
            </a>
          ))}
        </div>

        {/* Social icons */}
        <div data-scroll-reveal="true" className="mt-6 flex items-center justify-center gap-5 text-black/45 dark:text-white/45">
          {SOCIAL_LINKS.map(({ href, label, Icon, external }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="transition hover:text-[#171717] dark:hover:text-white"
            >
              <Icon className="h-[18px] w-[18px]" />
            </a>
          ))}
        </div>

        {/* Visitors pill */}
        <div data-scroll-reveal="true" className="mt-7 flex justify-center">
          <div className="inline-flex items-center gap-3 rounded-full border border-black/12 bg-black/[0.04] px-4 py-1.5 dark:border-white/[0.1] dark:bg-[#111113]">
            <VisitorAvatars />
            <span className="font-title italic text-sm tracking-tight text-[#171717] dark:text-[#f5f0e6] tabular-nums">
              {visitorCount !== null
                ? `${visitorCount.toLocaleString("en-US")}+ visitors`
                : "— visitors"}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
