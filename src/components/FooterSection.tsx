"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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

export function FooterSection() {
  const pathname = usePathname();
  const router = useRouter();

  const handleNavClick = (id: string) => {
    if (pathname !== "/") {
      router.push(id ? `/#${id}` : "/");
      return;
    }
    scrollToSection(id);
  };

  return (
    <footer className="relative mt-2 overflow-hidden pb-28 pt-10 text-[#171717] dark:text-[#f5f0e6]">
      
      <div className="relative mx-auto max-w-[680px] px-4 text-center">
        <p className="text-xs sm:text-[13px] tracking-wide text-black/50 dark:text-white/50">
          have a project in mind?
        </p>

        <div className="mt-2 flex items-center justify-center gap-3 sm:gap-4">
          <h2 className="font-heading text-5xl sm:text-[100px] font-bold leading-[0.7] tracking-tight text-[#171717] dark:text-[#f5f0e6]">
            Let&apos;s{" "}
            <span className="font-title -mt-26 italic font-normal text-[#60A5FA] dark:text-[#60A5FA]">
              build a partnership
            </span>
          </h2>
          <Image
            src="/partnership-jerseys.png"
            alt=""
            width={80}
            height={64}
            className="h-12 w-auto sm:h-22 shrink-0 object-contain"
            aria-hidden="true"
          />
        </div>

        <p className="mx-auto mt-5 max-w-md text-xs sm:text-sm leading-relaxed text-black/55 dark:text-white/55">
          Have a project in mind, an opportunity to share, or just want to talk cricket? I&apos;d love to hear from you.
        </p>

        <div className="mt-10 h-px w-full bg-black/10 dark:bg-white/10" />

        {/* Navigation links */}
        <nav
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
        <div className="mt-6 flex items-center justify-center gap-5 text-black/45 dark:text-white/45">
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
      </div>
    </footer>
  );
}
