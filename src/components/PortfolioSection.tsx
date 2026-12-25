"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ThemeToggleButton } from "@/components/ThemeToggle";
import { EmailIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/SocialIcons";
import { TechStackSection } from "@/components/TechStackSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { FreelanceSection } from "@/components/FreelanceSection";
import { ExperienceSection, EducationSection } from "@/components/ExperienceEducationSection";
import { GitHubActivitySection } from "@/components/GitHubActivitySection";
import SpecularButton from "@/components/SpecularButton";

const ROLES = [
  "Problem Solver",
  "Full-Stack Developer",
  "Competitive Programmer",
  "Extension Builder",
  "CS Undergrad",
];

const SOCIAL_LINKS = [
  { href: "#github", label: "GitHub", tooltip: "GitHub", Icon: GitHubIcon },
  { href: "#linkedin", label: "LinkedIn", tooltip: "LinkedIn", Icon: LinkedInIcon },
  { href: "#x", label: "X", tooltip: "X", Icon: XIcon },
  { href: "mailto:hello@example.com", label: "Email", tooltip: "hello@example.com", Icon: EmailIcon },
];

export function PortfolioSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [roleIndex, setRoleIndex] = useState(0);
  const [boxWidth, setBoxWidth] = useState<number | undefined>(undefined);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const isLight = mounted && resolvedTheme === "light";

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2600);
    return () => window.clearInterval(interval);
  }, []);

  useLayoutEffect(() => {
    if (measureRef.current) {
      setBoxWidth(measureRef.current.offsetWidth);
    }
  }, [roleIndex]);

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  return (
    <section
      id="portfolio"
      className="w-full min-h-dvh flex flex-col justify-center bg-[#fafafa] text-[#171717] dark:bg-[#000000] dark:text-[#e5e7eb] px-5 py-2"
    >
      <div className="mx-auto w-full max-w-[700px]">
        {/* Upper video banner */}
        <div className="relative">
          <div className="relative h-[clamp(197px,38dvh,405px)] w-full overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-black">
            <video
              ref={videoRef}
              src="/banner-video.mp4"
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="h-93 w-full object-cover"
            />
          </div>

          {/* Avatar + controls row */}
          <div className="relative z-10 flex items-end justify-between px-4 sm:px-5">
            <div className="flex items-end gap-2.5">
              {/* "Hire me" annotation */}
              <div className="hidden sm:flex flex-col items-end -ml-16 mb-3 text-black/80 dark:text-white/85 select-none">
                <span className="font-handwriting text-xl font-medium -rotate-6 leading-none -translate-y-1.5 mb-0.5">
                  Hire me
                </span>
                <svg
                  viewBox="0 0 46 32"
                  className="w-9 h-6 text-black/75 dark:text-white/80 mt-0.5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 3 C 6 20, 20 26, 40 24"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M34 19.5 L 41 24 L 34.5 28.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Circular profile avatar */}
              <div className="-mt-10 sm:-mt-12 h-20 w-20 sm:h-24 sm:w-24 rounded-full border-4 border-[#fafafa] dark:border-[#000000] bg-[#e5e7eb] dark:bg-[#14171c] overflow-hidden flex items-center justify-center shadow-lg">
                <span className="font-heading text-xl sm:text-2xl text-[#3b82f6]">
                  SS
                </span>
              </div>

              {/* Small circular icon buttons */}
              <div className="mb-1.5 flex items-center gap-2">
                <ThemeToggleButton
                  variant="circle"
                  start="center"
                  className="h-7 w-7 border border-black/15 dark:border-white/15"
                />
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={isMuted ? "Unmute banner video" : "Mute banner video"}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-black/15 bg-black/5 text-black/75 transition hover:border-black/30 hover:text-black dark:border-white/15 dark:bg-[#0f1115] dark:text-white/75 dark:hover:border-white/30 dark:hover:text-white"
                >
                  {isMuted ? (
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M11 5 6 9H2v6h4l5 4V5Z" strokeLinejoin="round" />
                      <path d="m22 9-6 6m0-6 6 6" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M11 5 6 9H2v6h4l5 4V5Z" strokeLinejoin="round" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" strokeLinecap="round" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="mb-1.5 text-right ">
              <span className="font-handwriting text-base sm:text-lg text-black/80 dark:text-white/85 border-b border-black/25 dark:border-white/30 pb-0.5">
                Available for freelance
              </span>
            </div>
          </div>
        </div>

        {/* Name & role */}
        <div className="mt-4">
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl sm:text-[34px] font-normal tracking-tight text-[#3b82f6] leading-tight">
              Sujal Shah
            </h1>
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-[#38bdf8] shrink-0"
              fill="currentColor"
              aria-label="Verified"
            >
              <path d="M12 2l2.39 2.13 3.16-.25.74 3.09 2.75 1.56-1.08 2.98 1.08 2.98-2.75 1.56-.74 3.09-3.16-.25L12 21l-2.39-2.13-3.16.25-.74-3.09-2.75-1.56 1.08-2.98-1.08-2.98 2.75-1.56.74-3.09 3.16.25L12 2zm-1.1 13.2 5.3-5.3-1.4-1.4-3.9 3.88-1.9-1.88-1.4 1.4 3.3 3.3z" />
            </svg>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm sm:text-[15px] text-black/70 dark:text-white/75">
            <span>I&apos;m a</span>
            <span
              className="relative inline-flex items-center border border-[#3b82f6]/85 px-2.5 py-0.5 text-[#171717] dark:text-white font-medium transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={boxWidth ? { width: `${boxWidth}px` } : undefined}
            >
              <span aria-hidden="true" className="pointer-events-none absolute -top-[3.5px] -left-[3.5px] h-[6px] w-[6px] border border-[#3b82f6] bg-[#fafafa] dark:bg-[#000000]" />
              <span aria-hidden="true" className="pointer-events-none absolute -top-[3.5px] -right-[3.5px] h-[6px] w-[6px] border border-[#3b82f6] bg-[#fafafa] dark:bg-[#000000]" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-[3.5px] -left-[3.5px] h-[6px] w-[6px] border border-[#3b82f6] bg-[#fafafa] dark:bg-[#000000]" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-[3.5px] -right-[3.5px] h-[6px] w-[6px] border border-[#3b82f6] bg-[#fafafa] dark:bg-[#000000]" />

              <span className="block w-full overflow-hidden whitespace-nowrap">
                <span key={roleIndex} className="animate-role-enter inline-block">
                  {ROLES[roleIndex]}
                </span>
              </span>
            </span>

            <span
              ref={measureRef}
              aria-hidden="true"
              className="pointer-events-none invisible fixed -top-[9999px] left-0 whitespace-nowrap border border-transparent px-2.5 py-0.5 text-sm sm:text-[15px] font-medium"
            >
              {ROLES[roleIndex]}
            </span>
          </div>
        </div>

        {/* About me */}
        <div className="mt-4.5">
          <div className="flex items-center gap-2">
            <Image
              src="/helmet.png"
              alt=""
              width={40}
              height={40}
              className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 object-contain"
              aria-hidden="true"
            />
            <h2 className="font-heading text-base sm:text-lg text-[#171717] dark:text-white">
              about me.
            </h2>
          </div>

          <div className="mt-3.5 space-y-2.5 text-[13.5px] sm:text-[14.5px] leading-[2] text-black/70 dark:text-white/75">
            <p>
              Hey! I&apos;m <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">Sumeet</span> — a{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">full-stack developer</span> and CS undergrad at{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">SPPU</span> who loves{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">shipping products</span> end to end. I build web apps with{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">Next.js</span>, make{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">Chrome extensions</span> that fix my own annoyances, and run{" "}
              <span className="text-[#171717] dark:text-white font-medium">Veloce Studio</span>, taking client work from brief to production.
            </p>
            <p>
              When I step away from the editor, you&apos;ll probably find me in a{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">CodeChef Starters</span> round, keeping my{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">LeetCode streak</span> alive, or diving into another DSA rabbit hole on{" "}
              <span className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30">CrackAlgo</span>.
            </p>
          </div>

          <p className="mt-3.5 text-[12px] leading-relaxed text-black/50 dark:text-white/45">
            sumeetdk · Pune, India · B.E. Computer Science, SPPU (2028) · CrackAlgo: 1,000+ users · CodeChef 3★ (1608) · Open to software engineering internships &amp; remote roles
          </p>

          <p className="mt-2.5 text-[13px] sm:text-sm text-black/65 dark:text-white/70">
            Get my formal resume{" "}
            <a
              href="#contact"
              className="text-[#171717] dark:text-white font-medium underline underline-offset-4 decoration-black/30 hover:decoration-black dark:decoration-white/40 dark:hover:decoration-white"
            >
              here.
            </a>
          </p>

          <div id="contact" className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="mailto:hello@example.com"
                className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs sm:text-sm font-medium text-white transition hover:bg-[#2563eb]"
              >
                <span>Get in touch</span>
                <span aria-hidden="true">→</span>
              </a>
              <SpecularButton
                size="sm"
                radius={8}
                tint={isLight ? "#000000" : "#ffffff"}
                tintOpacity={0.04}
                textColor={isLight ? "#171717" : "#f5f5f5"}
                lineColor={isLight ? "#171717" : "#ffffff"}
                baseColor={isLight ? "#a3a3a3" : "#525252"}
                intensity={1}
                idleIntensity={0.35}
                shineSize={10}
                shineFade={34}
                thickness={1.2}
                glow={1}
                followMouse
                proximity={250}
                className="!px-3 !py-3 !text-xs sm:!text-sm"
                onClick={() => {
                  window.location.hash = "book-call";
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                <span>Book a call</span>
              </SpecularButton>
            </div>

            {/* Social links on the right of the CTA row */}
            <div className="flex items-center gap-2 text-black/55 dark:text-white/55">
              {SOCIAL_LINKS.map(({ href, label, tooltip, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="group relative inline-flex select-none items-center justify-center rounded-xl p-1.5 transition hover:bg-black/5 hover:text-black dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-[#171717] px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-[#f3efe6] dark:text-[#171717]"
                  >
                    {tooltip}
                  </span>
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          <TechStackSection />
          <ProjectsSection />
          <FreelanceSection />
          <ExperienceSection />
          <EducationSection />
          <GitHubActivitySection username="sujalshah593" />
        </div>
      </div>
    </section>
  );
}
