"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { CricketBackground } from "@/components/CricketBackground";
import { FooterSection } from "@/components/FooterSection";
import { usePageEntrance } from "@/components/PageTransition";
import { PortfolioDock } from "@/components/PortfolioDock";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectViewToggle, type ProjectViewMode } from "@/components/ProjectViewToggle";
import { Tooltip } from "@/components/Tooltip";
import { FEATURED_PROJECTS, PROJECTS } from "@/data/projects";

export function AllProjectsView() {
  const [view, setView] = useState<ProjectViewMode>("grid");
  const mainRef = useRef<HTMLElement>(null);

  usePageEntrance(mainRef);

  const scrollToProject = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#fafafa] text-[#171717] dark:bg-black dark:text-[#f5f0e6]">
      <CricketBackground />

      <main ref={mainRef} className="relative z-10 mx-auto w-full max-w-3xl px-4 pt-16 pb-16">
        {/* Page Header */}
        <header className="text-left">
          <Link
            href="/"
            data-cursor="pointer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] text-black/55 transition-colors hover:text-[#171717] dark:text-white/55 dark:hover:text-white"
          >
            <span aria-hidden="true">←</span>
            <span>Back home</span>
          </Link>

          <h2
            data-page-enter="heading"
            className="font-title mt-5 text-4xl sm:text-[54px] font-semibold  text-[#171717] dark:text-[#f5f0e6]"
          >
            Things I&apos;ve built
          </h2>

          <p
            data-page-enter="description"
            className="font-heading mt-4 max-w-2xl text-xs sm:text-sm leading-relaxed text-black/65 dark:text-white/60"
          >
            Projects by Sujal Shah — a collection of full-stack applications, AI-powered
            solutions, client work, and experiments built while learning and exploring new
            technologies.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs sm:text-[13px] text-black/60 dark:text-white/55">
            <span>Featured projects:</span>
            {FEATURED_PROJECTS.map((project, idx) => (
              <span key={project.id} className="inline-flex items-center gap-2">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-black/35 dark:text-white/35">
                    ·
                  </span>
                )}
                <Tooltip
                  content={
                    project.id === "quantum-lab"
                      ? "Interactive virtual laboratory for students"
                      : project.subtitle
                  }
                  focusableChild
                >
                  <button
                    type="button"
                    onClick={() => scrollToProject(project.id)}
                    data-cursor="pointer"
                    className="cursor-pointer font-bold text-[#171717] underline decoration-black/35 underline-offset-4 transition-colors duration-150 hover:text-[#2563EB] hover:decoration-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:text-[#f5f0e6] dark:decoration-white/40 dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
                  >
                    {project.title}
                  </button>
                </Tooltip>
              </span>
            ))}
          </div>
        </header>

        {/* All Projects Section */}
        <section aria-labelledby="all-projects-heading" className="mt-14 sm:mt-16">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Image
                src="/batsman_no_bg.webp"
                alt=""
                width={64}
                height={64}
                className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 object-contain"
                aria-hidden="true"
              />
              <h2
                id="all-projects-heading"
                className="font-title text-3xl sm:text-[38px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]"
              >
                All projects
              </h2>
            </div>

            <ProjectViewToggle view={view} onChange={setView} />
          </div>

          <motion.div
            layout
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`mt-8 grid gap-x-10 gap-y-12 ${
              view === "grid" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {PROJECTS.map((project) => (
              <motion.div
                key={project.id}
                id={project.id}
                data-page-enter="card"
                layout
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="scroll-mt-20"
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </motion.div>
        </section>
      </main>

      <FooterSection />
      <PortfolioDock />
    </div>
  );
}
