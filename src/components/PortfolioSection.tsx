"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import RotatingText from "@/components/RotatingText";
import { ThemeToggleButton } from "@/components/ThemeToggle";
import { EmailIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/SocialIcons";
import { ProjectsSection } from "@/components/ProjectsSection";
import { FreelanceSection } from "@/components/FreelanceSection";
import { ExperienceSection, EducationSection } from "@/components/ExperienceEducationSection";
import { WhereToFindMeSection } from "@/components/WhereToFindMeSection";
import { ToolsQuoteSection } from "@/components/ToolsQuoteSection";
import { Tooltip } from "@/components/Tooltip";
import { FooterSection } from "@/components/FooterSection";
import { PortfolioDock } from "@/components/PortfolioDock";
import SpecularButton from "@/components/SpecularButton";
import { useScrollReveal } from "@/components/ScrollReveal";

const TechStackSection = dynamic(
  () => import("@/components/TechStackSection").then((m) => m.TechStackSection),
  { ssr: true }
);
const GitHubActivitySection = dynamic(
  () => import("@/components/GitHubActivitySection").then((m) => m.GitHubActivitySection),
  { ssr: false }
);
const Folder = dynamic(() => import("@/components/Folder"), { ssr: false });

const RESUME_FOLDER_ITEMS = [
  { title: "Sujal Shah", description: "B.Tech CE (AI) · Resume" },
  { title: "Experience", description: "Tierce India · Veloce" },
  { title: "Open PDF", description: "View formal resume" },
];

const ROLES = [
  "Problem Solver",
  "Full-Stack Developer",
  "Competitive Programmer",
  "Extension Builder",
  "CS Undergraduate",
];

const SOCIAL_LINKS = [
  { href: "https://github.com/sujalshah593", label: "GitHub", tooltip: "GitHub", Icon: GitHubIcon },
  { href: "https://www.linkedin.com/in/sujal-shah13/", label: "LinkedIn", tooltip: "LinkedIn", Icon: LinkedInIcon },
  { href: "https://x.com/Sujal_Shah0098", label: "X", tooltip: "X", Icon: XIcon },
  { href: "mailto:sujalshah593@gmail.com", label: "Email", tooltip: "sujalshah593@gmail.com", Icon: EmailIcon },
];

function RoleBadge() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="mt-1.5 flex flex-wrap items-center gap-2 text-sm sm:text-[15px] text-black/70 dark:text-white/75">
      <span>I&apos;m a</span>
      <RotatingText
        texts={ROLES}
        effect="slide"
        direction="up"
        highlight={true}
        highlightColor="#3b82f6"
        auto={isVisible}
        staggerFrom="last"
        staggerDuration={0.025}
        splitLevelClassName="overflow-hidden pb-0.5"
        mainClassName="font-medium rounded-md px-2.5 py-0.5"
        rotationInterval={2600}
      />
    </div>
  );
}

export function PortfolioSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  useScrollReveal(aboutRef, {
    selector: '[data-scroll-reveal="about"]',
    stagger: 0.1,
  });

  useScrollReveal(contactRef, {
    selector: '[data-scroll-reveal="contact"]',
    stagger: 0.1,
  });
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const isLight = mounted && resolvedTheme === "light";

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let inView = true;

    const syncPlayback = () => {
      if (inView && !document.hidden) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.1 }
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, []);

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
      className="w-full min-h-dvh flex flex-col justify-center text-[#171717] dark:text-[#e5e7eb] px-5 py-2"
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
            {/* "Hire me" annotation (separate divs for text & arrow, positioned outside left edge) */}
            <div className="pointer-events-none hidden sm:block absolute -left-21 bottom-6 z-20 select-none text-black/80 dark:text-white/85">
              <div className="font-handwriting text-3xl font-medium -rotate-14 leading-none">
                On strike!
              </div>
              <div className="mt-0.5 translate-x-9">
                <svg
                  viewBox="0 0 80 60"
                  className="w-16 h-14 text-black/75 dark:text-white/80"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10 4c-6 22 0 46 52 54" />
                  <path d="m52 50 11 8-12 5" />
                </svg>
              </div>
            </div>

            <div className="flex items-end gap-2.5">
              {/* Circular profile avatar */}
              <div className="-mt-10 sm:-mt-12 h-20 w-20 sm:h-24 sm:w-24 rounded-full border-4 border-[#fafafa] dark:border-[#000000] bg-[#e5e7eb] dark:bg-[#14171c] overflow-hidden flex items-center justify-center shadow-lg">
                <Image
                  src="/profile.jpg"
                  alt="Sujal Shah"
                  width={96}
                  height={96}
                  priority
                  className="h-full w-full object-cover object-[50%_30%]"
                />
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

            <div className="mb-1.5 text-right">
              <button
                type="button"
                data-cursor="pointer"
                onClick={() => window.dispatchEvent(new CustomEvent("open-book-call"))}
                className="group inline-flex items-center gap-1.5 font-handwriting text-base sm:text-lg text-black/80 dark:text-white/85 transition-colors hover:text-[#3b82f6] dark:hover:text-[#60a5fa]"
                aria-label="Available for freelance — click to book a call"
              >
                <span className="border-b border-black/25 dark:border-white/30 group-hover:border-[#3b82f6]/60 dark:group-hover:border-[#60a5fa]/60 pb-0.5 transition-colors">
                  Available for freelance
                </span>
                <svg
                  viewBox="0 0 34 22"
                  fill="none"
                  className="h-5 w-7 shrink-0 text-[#3b82f6] dark:text-[#60a5fa] transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  <path
                    d="M3 11.2C11.5 10.7 21.5 10.9 30.5 11"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <path
                    d="M25 6C27.4 8.2 29.6 9.8 31 11C29.4 12.3 27.2 14.1 25 16"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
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

          <RoleBadge />
        </div>

        {/* About me */}
        <div ref={aboutRef} className="mt-4.5">
          <div data-scroll-reveal="about" className="flex items-center gap-2">
            <Image
              src="/helmet.webp"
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
            <p data-scroll-reveal="about">
              Hey! I&apos;m{" "}
              <Tooltip
                content="Sujal Shah · Gandhinagar, India"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                Sujal Shah
              </Tooltip>{" "}
              — a{" "}
              <Tooltip
                content="Building frontend and backend applications"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                full-stack developer
              </Tooltip>
              ,{" "}
              <Tooltip
                content="Exploring LLMs, RAG & AI engineering"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                AI learner
              </Tooltip>
              , and Computer Engineering (AI) undergrad at{" "}
              <Tooltip
                content="Institute of Advanced Research · B.Tech CE (AI) · 2028"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                IAR, Gandhinagar
              </Tooltip>
              . I start by understanding the client&apos;s business challenges, then design, develop, and deliver{" "}
              <Tooltip
                content="Tailored web apps, APIs & full-stack products"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                custom software solutions
              </Tooltip>{" "}
              tailored to their needs.
            </p>
            <p data-scroll-reveal="about">
              I spent six months at{" "}
              <Tooltip
                content="Full Stack Developer Intern · 6 months"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                Tierce India
              </Tooltip>{" "}
              as a full-stack development intern, working on real-world software. These days, I&apos;m exploring{" "}
              <Tooltip
                content="Making language models faster and more efficient"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                LLM inference optimization
              </Tooltip>
              ,{" "}
              <Tooltip
                content="Building systems that automate tasks"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                AI agents
              </Tooltip>
              , and{" "}
              <Tooltip
                content="Finding relevant information for AI-generated answers"
                className="text-[#171717] dark:text-white underline underline-offset-4 decoration-black/25 dark:decoration-white/30 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
              >
                retrieval systems
              </Tooltip>
              , alongside building products and taking on freelance projects.
            </p>
          </div>

          <p
            data-scroll-reveal="about"
            className="mt-3.5 text-[12px] leading-relaxed text-black/50 dark:text-white/45"
          >
            sujalshah593 · Gandhinagar, India · B.Tech Computer Engineering (AI), IAR (2028) · 96 LeetCode Problems Solved · Open to Internships, Freelance &amp; Remote Opportunities.
          </p>

          <div data-scroll-reveal="about" className="mt-4 flex items-center gap-4">
            <Folder
              label="Resume"
              mode="flap"
              variant="solid"
              color="#3b82f6"
              size={0.38}
              theme={isLight ? "light" : "dark"}
              items={RESUME_FOLDER_ITEMS}
              onItemClick={() => {
                window.open("/Sujal-Shah-Resume.pdf", "_blank", "noopener,noreferrer");
              }}
            />
            <div className="text-xs sm:text-[13px] text-black/60 dark:text-white/65">
              <p className="font-medium text-[#171717] dark:text-white">
                Get my formal resume
              </p>
              <p className="mt-0.5 text-[11px] sm:text-xs text-black/45 dark:text-white/45">
                Click the folder to peek, or click any page to open PDF
              </p>
            </div>
          </div>

          <div id="contact" ref={contactRef} className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-scroll-reveal="contact"
                onClick={() => window.dispatchEvent(new CustomEvent("open-say-hi"))}
                className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs sm:text-sm font-medium text-white transition hover:bg-[#2563eb]"
              >
                <span>Get in touch</span>
                <span aria-hidden="true">→</span>
              </button>
              <div data-scroll-reveal="contact">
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
                  window.dispatchEvent(new CustomEvent("open-book-call"));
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
            </div>

            {/* Social links on the right of the CTA row */}
            <div data-scroll-reveal="contact" className="flex items-center gap-2 text-black/55 dark:text-white/55">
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
          <WhereToFindMeSection />
          <ToolsQuoteSection />
        </div>
      </div>
      <FooterSection />
      <PortfolioDock />
    </section>
  );
}
