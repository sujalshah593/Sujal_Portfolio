"use client";

import Image from "next/image";
import { useRef } from "react";
import { Tooltip } from "@/components/Tooltip";
import { useScrollReveal } from "@/components/ScrollReveal";

interface TimelineRow {
  title: string;
  date: string;
  active?: boolean;
  subtitle: React.ReactNode;
  description?: React.ReactNode | React.ReactNode[];
  bullets?: React.ReactNode[];
}

function TimelineSection({
  id,
  icon,
  title,
  items,
  className = "",
  titleClassName = "",
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  items: TimelineRow[];
  className?: string;
  titleClassName?: string;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  useScrollReveal(sectionRef, { stagger: 0.1 });

  return (
    <div id={id} ref={sectionRef} className={className}>
      {/* Header */}
      <div data-scroll-reveal="true" className="flex items-center gap-2.5">
        {icon}
        <h2 className="font-title text-2xl sm:text-[40px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
          {title}
        </h2>
      </div>

      {/* Timeline list */}
      <div className="relative mt-6 ml-2.5 border-l border-black/15 pl-6 dark:border-white/20">
        <div className="space-y-8">
          {items.map((item) => (
            <div key={item.title} data-scroll-reveal="true" className="relative">
              {/* Timeline dot */}
              <span
                aria-hidden="true"
                className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-[#050505] ${
                  item.active
                    ? "bg-[#3B82F6] dark:bg-[#60A5FA]"
                    : "bg-black/35 dark:bg-white/60"
                }`}
              />

              {/* Title & Date */}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3
                  className={`text-sm sm:text-[20px] font-semibold text-[#171717] dark:text-[#f5f0e6] ${titleClassName}`}
                >
                  {item.title}
                </h3>
                <span className="text-xs text-black/45 dark:text-white/45">
                  {item.date}
                </span>
              </div>

              {/* Subtitle */}
              <div className="mt-0.5 text-xs sm:text-[13px] text-black/55 dark:text-white/55">
                {item.subtitle}
              </div>

              {/* Description */}
              {item.description &&
                (Array.isArray(item.description) ? item.description : [item.description]).map(
                  (paragraph, idx) => (
                    <p
                      key={idx}
                      className={`${
                        idx === 0 ? "mt-3" : "mt-2"
                      } text-xs sm:text-[13px] leading-relaxed text-black/70 dark:text-white/70`}
                    >
                      {paragraph}
                    </p>
                  )
                )}

              {/* Bullet points */}
              {item.bullets && item.bullets.length > 0 && (
                <ul className="mt-2.5 space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-black/70 dark:text-white/70">
                  {item.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-black/45 dark:bg-white/60"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const EXPERIENCE_ITEMS: TimelineRow[] = [
  {
    title: "Tierce India",
    date: "May 2026 – Oct 2026",
    subtitle: "Full Stack Developer Intern · Internship · Remote",
    description: [
      <>
        Contributed to the development of{" "}
        <Tooltip content="Visa application and management platform" focusableChild>
          <a
            href="https://www.octyraa.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline underline-offset-4 text-[#171717] dark:text-white hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB] transition-colors duration-150"
          >
            Octyraa
          </a>
        </Tooltip>
        , a visa application and management platform, building role-based dashboards, lead management, customer tracking, and follow-up workflows for agencies, branches, and staff.
      </>,
      "Implemented RESTful APIs, email OTP authentication, and payment configuration. Gained hands-on experience in translating business requirements into functional software and understanding end-to-end application development.",
    ],
  },
  {
    title: "Unified Mentor",
    date: "July 2025 – Oct 2025",
    subtitle: "Frontend Developer Intern · Internship · Remote",
    description: [
      "Developed responsive, user-friendly web interfaces using HTML, CSS, JavaScript, and React. Focused on clean layouts, reusable components, and interactive user experiences.",
      "Improved frontend responsiveness and usability while strengthening my understanding of modern web development and UI/UX principles.",
    ],
  },
];

const EDUCATION_ITEMS: TimelineRow[] = [
  {
    title: "Bachelor of Technology (B.Tech) in Computer Science",
    date: "Aug 2024 - July 2028",
    active: true,
    subtitle: (
      <div className="flex flex-wrap items-center gap-2">
        <span>
          <Tooltip
            content="B.Tech in Computer Science · Gandhinagar"
            className="underline decoration-black/30 decoration-dashed underline-offset-4 dark:decoration-white/35 hover:text-[#2563EB] hover:decoration-[#2563EB] dark:hover:text-[#2563EB] dark:hover:decoration-[#2563EB]"
          >
            Institute of Advanced Research
          </Tooltip>{" "}
          · Gandhinagar
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-medium text-[#2563EB] dark:border-[#1E3A5F] dark:bg-[#0C1729] dark:text-[#60A5FA]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
          Pursuing
        </span>
      </div>
    ),
    description:
      "Coursework in AI fundamentals; most of my free time goes into data structures, algorithms and competitive programming.",
  },
  {
    title: "Higher Secondary Certificate (HSC)",
    date: "2024",
    subtitle: "Sapphire Public School , Vadodara",
  },
];

export function ExperienceSection() {
  return (
    <TimelineSection
      id="experience"
      icon={
        <Image
          src="/gloves_no_bg.webp"
          alt=""
          width={40}
          height={40}
          className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 object-contain"
          aria-hidden="true"
        />
      }
      title="Experience"
      items={EXPERIENCE_ITEMS}
      className="mt-25"
      titleClassName="font-title"
    />
  );
}

export function EducationSection() {
  return (
    <TimelineSection
      id="education"
      icon={
        <Image
          src="/hat_no_bg.webp"
          alt=""
          width={40}
          height={40}
          className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 object-contain"
          aria-hidden="true"
        />
      }
      title="Education"
      items={EDUCATION_ITEMS}
      className="mt-25 pb-16"
    />
  );
}
