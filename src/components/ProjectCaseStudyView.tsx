"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { CricketBackground } from "@/components/CricketBackground";
import { FooterSection } from "@/components/FooterSection";
import { usePageEntrance } from "@/components/PageTransition";
import { PortfolioDock } from "@/components/PortfolioDock";
import { getProjectGithubUrl } from "@/data/projects";
import type { ProjectCaseStudy } from "@/data/projectCaseStudies";

export function ProjectCaseStudyView({ study }: { study: ProjectCaseStudy }) {
  const [activeSection, setActiveSection] = useState(study.sections[0]?.id ?? "overview");
  const mainRef = useRef<HTMLElement>(null);
  const githubUrl = getProjectGithubUrl(study.slug);

  usePageEntrance(mainRef);

  useEffect(() => {
    const ids = study.sections.map((s) => s.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [study.sections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(id);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#fafafa] text-[#171717] dark:bg-black dark:text-[#f5f0e6]">
      {/* <CricketBackground /> */}

      <main ref={mainRef} className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 pt-10 pb-20">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-black/45 dark:text-white/45"
        >
          <Link
            href="/"
            className="transition-colors hover:text-[#171717] dark:hover:text-white"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/projects"
            className="transition-colors hover:text-[#171717] dark:hover:text-white"
          >
            Projects
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-black/80 dark:text-white/80">{study.title}</span>
        </nav>

        {/* Hero 2-column grid */}
        <section className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-black/50 dark:text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6] dark:bg-[#60A5FA]" aria-hidden="true" />
              <span>{study.eyebrow}</span>
            </div>

            <h1
              data-page-enter="heading"
              className="font-title mt-3 text-4xl sm:text-[54px] font-normal leading-[1.05] tracking-tight text-[#171717] dark:text-[#f5f0e6]"
            >
              {study.title}
            </h1>

            <p
              data-page-enter="description"
              className="mt-4 max-w-xl text-sm sm:text-[15px] leading-relaxed text-black/70 dark:text-white/75"
            >
              {study.tagline}
            </p>

            <p className="mt-3 text-xs text-black/50 dark:text-white/50">
              Designed and built by{" "}
              <Link
                href="/"
                className="text-[#171717] underline underline-offset-4 decoration-black/25 hover:decoration-black dark:text-white dark:decoration-white/30 dark:hover:decoration-white"
              >
                Sujal Shah
              </Link>
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {study.visitUrl ? (
                <a
                  href={study.visitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3B82F6] px-5 py-2.5 text-xs sm:text-[13px] font-medium text-white transition hover:bg-black/85 dark:bg-[#f5f0e6] dark:text-[#111111] dark:hover:bg-white"
                >
                  <span>Visit {study.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}

              {githubUrl ? (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${study.title} source code on GitHub`}
                  className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-2.5 text-xs sm:text-[13px] font-medium text-[#171717] transition duration-200 hover:border-[#2563EB]/50 hover:text-[#2563EB] dark:border-white/15 dark:text-[#f5f0e6] dark:hover:border-[#2563EB]/60 dark:hover:text-[#2563EB]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width={16}
                    height={16}
                    className="h-4 w-4 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.18-.02-2.14-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                  <span>Source Code</span>
                </a>
              ) : null}

              <Link
                href="/projects"
                className="inline-flex items-center rounded-full border border-black/15 px-5 py-2.5 text-xs sm:text-[13px] font-medium text-[#171717] transition hover:bg-black/[0.04] dark:border-white/15 dark:text-[#f5f0e6] dark:hover:bg-white/[0.06]"
              >
                All projects
              </Link>
            </div>
          </div>

          {/* Right Media Window */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-3xl bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.16),transparent_70%)] blur-xl"
            />
            <div className="relative overflow-hidden rounded-2xl   bg-[#000000] shadow-[0_20px_60px_rgba(0,0,0,0.2)]  dark:shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
              <div className="flex h-7 items-center gap-1.5 border-b border-white/[0.07] bg-[#1a1a1d] px-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>

              {study.media.type === "video" ? (
                <div className="relative aspect-[16/10] w-full bg-black">
                  <video
                    src={study.media.src}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="relative aspect-[16/10] w-full bg-[#070707]">
                  <Image
                    src={study.media.src}
                    alt={study.media.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover object-top"
                    priority
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Metrics Strip */}
        <section
          aria-label="Project highlights"
          className="mt-12 overflow-hidden rounded-2xl border border-black/10 bg-black/[0.015] dark:border-white/10 dark:bg-black"
        >
          <div className="grid grid-cols-2 divide-y divide-black/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-white/10">
            {study.metrics.map((metric) => (
              <div key={metric.label} className="px-6 py-5">
                <div className="font-title text-2xl sm:text-[32px] font-normal tracking-tight text-[#171717] dark:text-[#f5f0e6]">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs text-black/50 dark:text-white/45">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sticky Sidebar + Case Study Content */}
        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-[190px_1fr]">
          <aside className="hidden md:block">
            <div className="sticky top-20">
              <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-black/40 dark:text-white/40">
                On this page
              </div>
              <nav aria-label="Case study sections" className="mt-4 border-l border-black/10 dark:border-white/10">
                <ul className="space-y-1">
                  {study.sections.map((section) => {
                    const isActive = activeSection === section.id;
                    return (
                      <li key={section.id}>
                        <button
                          type="button"
                          onClick={() => scrollToSection(section.id)}
                          className={`-ml-px block w-full cursor-pointer border-l-2 py-1.5 pl-3.5 text-left text-[13px] transition-colors ${
                            isActive
                              ? "border-[#3B82F6] dark:border-[#60A5FA] font-medium text-[#171717] dark:text-white"
                              : "border-transparent text-black/50 hover:text-[#171717] dark:text-white/50 dark:hover:text-white/85"
                          }`}
                        >
                          {section.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </aside>

          <div className="space-y-14">
            {study.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-20">
                <div className="font-mono text-[11px] font-medium text-[#3B82F6] dark:text-[#60A5FA]">
                  {section.number}
                </div>
                <h2 className="font-title mt-1 text-2xl sm:text-[32px] font-normal tracking-tight text-[#171717] dark:text-[#f5f0e6]">
                  {section.title}
                </h2>

                <div className="mt-4 space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-black/70 dark:text-white/75">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {section.bullets ? (
                  <ul className="mt-4 space-y-2 text-sm sm:text-[15px] text-black/70 dark:text-white/75">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6] dark:bg-[#60A5FA]"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {section.tags ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {section.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-black/10 bg-black/[0.03] px-3 py-1 text-xs font-medium text-black/75 dark:border-white/12 dark:bg-white/[0.04] dark:text-white/80"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        </div>
      </main>

      <FooterSection />
      <PortfolioDock />
    </div>
  );
}
