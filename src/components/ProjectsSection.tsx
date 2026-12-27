"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectViewToggle, type ProjectViewMode } from "@/components/ProjectViewToggle";
import { FEATURED_PROJECTS, PROJECTS } from "@/data/projects";
import { useScrollReveal } from "@/components/ScrollReveal";

export function ProjectsSection() {
  const [view, setView] = useState<ProjectViewMode>("grid");
  const sectionRef = useRef<HTMLDivElement>(null);

  useScrollReveal(sectionRef, { stagger: 0.1 });

  return (
    <div id="projects" ref={sectionRef} className="mt-28 pb-4">
      {/* Header row */}
      <div className="flex items-center justify-between gap-4">
        <div data-scroll-reveal="true" className="flex items-center gap-2.5">
          <Image
            src="/batsman_no_bg.webp"
            alt=""
            width={64}
            height={64}
            className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 object-contain"
            aria-hidden="true"
          />
          <h2 className="font-title text-2xl sm:text-[40px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
            Projects
          </h2>
        </div>

        <div data-scroll-reveal="true">
          <ProjectViewToggle view={view} onChange={setView} />
        </div>
      </div>

      {/* Featured projects grid / list */}
      <div
        className={`mt-6 grid gap-x-6 gap-y-9 ${
          view === "grid" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {FEATURED_PROJECTS.map((project) => (
          <ProjectCard key={project.title} project={project} dataScrollReveal="true" />
        ))}
      </div>

      {/* Navigate to All Projects page */}
      {PROJECTS.length > FEATURED_PROJECTS.length && (
        <div data-scroll-reveal="true" className="mt-8 flex justify-center">
          <Link
            href="/projects"
            data-cursor="pointer"
            className="rounded-lg border border-black/15 bg-black/[0.03] px-4 py-2 text-xs sm:text-[13px] font-medium text-[#171717]/85 transition hover:border-black/30 hover:bg-black/5 dark:border-white/15 dark:bg-[#11100f] dark:text-white/85 dark:hover:border-white/30 dark:hover:bg-[#1a1816]"
          >
            Show all projects
          </Link>
        </div>
      )}
    </div>
  );
}
