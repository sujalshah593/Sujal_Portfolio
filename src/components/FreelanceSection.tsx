"use client";

import Image from "next/image";
import { useRef } from "react";
import { ProjectCard, type ProjectItem } from "@/components/ProjectCard";
import { QUANTUM_LAB_PROJECT, SHREEJI_PROJECT } from "@/data/projects";
import { useScrollReveal } from "@/components/ScrollReveal";

const FREELANCE_ITEMS: ProjectItem[] = [
  QUANTUM_LAB_PROJECT,
  SHREEJI_PROJECT,
];

export function FreelanceSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  useScrollReveal(sectionRef, { stagger: 0.1 });

  return (
    <div id="freelance" ref={sectionRef} className="mt-25 pb-4">
      {/* Header */}
      <div data-scroll-reveal="true" className="flex items-center gap-2.5">
        <Image
          src="/bowler_no_bg.webp"
          alt=""
          width={40}
          height={40}
          className="h-9 w-9 sm:h-13 sm:w-13 shrink-0 object-contain"
          aria-hidden="true"
        />
        <h2 className="font-title text-2xl sm:text-[40px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
          Freelance Work
        </h2>
      </div>
      <p data-scroll-reveal="true" className="mt-2 text-xs sm:text-sm text-black/60 dark:text-white/55">
        Live sites shipped through Veloce Studio, from brief to production.
      </p>

      {/* Cards grid */}
      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2">
        {FREELANCE_ITEMS.map((project) => (
          <ProjectCard key={project.title} project={project} dataScrollReveal="true" />
        ))}
      </div>
    </div>
  );
}
