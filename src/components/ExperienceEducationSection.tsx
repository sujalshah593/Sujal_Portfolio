"use client";

interface TimelineRow {
  title: string;
  date: string;
  active?: boolean;
  subtitle: React.ReactNode;
  description?: string;
  bullets?: React.ReactNode[];
}

function ToriiIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" aria-hidden="true">
      {/* Top kasagi beam */}
      <path
        d="M5 12c12 3 26 3 38 0l-1.5 4.2c-11.5 2-23.5 2-35 0L5 12Z"
        fill="#dc2626"
      />
      {/* Secondary nuki beam */}
      <rect x="9" y="20" width="30" height="3.2" rx="1" fill="#b91c1c" />
      {/* Center plaque */}
      <rect x="21.5" y="15.5" width="5" height="6" rx="0.8" fill="#7f1d1d" />
      {/* Pillars */}
      <rect x="13" y="15.5" width="3.8" height="24.5" rx="1" fill="#dc2626" />
      <rect x="31.2" y="15.5" width="3.8" height="24.5" rx="1" fill="#dc2626" />
      {/* Pillar bases */}
      <rect x="11.5" y="38" width="6.8" height="3" rx="1" fill="#1f2937" />
      <rect x="29.7" y="38" width="6.8" height="3" rx="1" fill="#1f2937" />
    </svg>
  );
}

function SensuFanIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" aria-hidden="true">
      {/* Fan body */}
      <path
        d="M24 35 6 22a22 22 0 0 1 36 0L24 35Z"
        fill="#dc2626"
        stroke="#f59e0b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Fan ribs */}
      <path
        d="M24 35 12 16M24 35 18 13.5M24 35V12.5M24 35l6-21.5M24 35l12-19"
        stroke="#fde68a"
        strokeWidth="1.1"
        strokeOpacity="0.65"
      />
      {/* Decorative blossoms */}
      <circle cx="15.5" cy="21" r="2.1" fill="#fef3c7" />
      <circle cx="24" cy="18.5" r="2.3" fill="#fef3c7" />
      <circle cx="32.5" cy="21" r="2.1" fill="#fef3c7" />
      {/* Pivot */}
      <circle cx="24" cy="35" r="2.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.2" />
    </svg>
  );
}

function TimelineSection({
  id,
  icon,
  title,
  items,
  className = "",
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  items: TimelineRow[];
  className?: string;
}) {
  return (
    <div id={id} className={className}>
      {/* Header */}
      <div className="flex items-center gap-2.5">
        {icon}
        <h2 className="font-title text-2xl sm:text-[40px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
          {title}
        </h2>
      </div>

      {/* Timeline list */}
      <div className="relative mt-6 ml-2.5 border-l border-black/15 pl-6 dark:border-white/20">
        <div className="space-y-8">
          {items.map((item) => (
            <div key={item.title} className="relative">
              {/* Timeline dot */}
              <span
                aria-hidden="true"
                className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-[#050505] ${
                  item.active
                    ? "bg-[#f97316]"
                    : "bg-black/35 dark:bg-white/60"
                }`}
              />

              {/* Title & Date */}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-sm sm:text-[15px] font-semibold text-[#171717] dark:text-[#f5f0e6]">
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
              {item.description && (
                <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-black/70 dark:text-white/70">
                  {item.description}
                </p>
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
    title: "Founder & Full-Stack Developer",
    date: "Jun 2026 - Aug 2026",
    subtitle: "Veloce Studio · Freelance, Pune",
    description:
      "Running a small freelance studio, taking client projects from the first requirements brief to a production release as a solo developer.",
    bullets: [
      <>
        Designed and developed{" "}
        <a
          href="#pk-solar-power"
          className="font-medium text-[#171717] underline decoration-black/35 decoration-dashed underline-offset-4 transition hover:decoration-solid dark:text-white dark:decoration-white/40"
        >
          PK Solar Power
        </a>
        , a full-stack business website for a rooftop solar installation company – UI design, backend logic and production deployment.
      </>,
    ],
  },
];

const EDUCATION_ITEMS: TimelineRow[] = [
  {
    title: "Bachelor of Engineering (B.E) in Computer Science",
    date: "Aug 2024 - May 2028",
    active: true,
    subtitle: (
      <div className="flex flex-wrap items-center gap-2">
        <span>
          <span className="underline decoration-black/30 decoration-dashed underline-offset-4 dark:decoration-white/35">
            Savitribai Phule Pune University
          </span>{" "}
          · Pune
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-2 py-0.5 text-[11px] font-medium text-[#d97706] dark:text-[#fbbf24]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
          Pursuing
        </span>
      </div>
    ),
    description:
      "Coursework in CS fundamentals; most of my free time goes into data structures, algorithms and competitive programming.",
  },
  {
    title: "Higher Secondary Certificate (HSC)",
    date: "2024",
    subtitle: "Dr. D. Y. Patil English Medium School and Junior College",
  },
  {
    title: "Secondary School Certificate (SSC)",
    date: "2022",
    subtitle: "Dr. Cyrus Poonawalla English Medium School & Junior College",
  },
];

export function ExperienceSection() {
  return (
    <TimelineSection
      id="experience"
      icon={<ToriiIcon />}
      title="Experience"
      items={EXPERIENCE_ITEMS}
      className="mt-25"
    />
  );
}

export function EducationSection() {
  return (
    <TimelineSection
      id="education"
      icon={<SensuFanIcon />}
      title="Education"
      items={EDUCATION_ITEMS}
      className="mt-25 pb-16"
    />
  );
}
