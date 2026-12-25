"use client";

import { ProjectCard, type ProjectItem } from "@/components/ProjectCard";

const FREELANCE_ITEMS: ProjectItem[] = [
  {
    title: "PK Solar Power",
    subtitle: "Rooftop Solar Installer · Client Website",
    description:
      "A full-stack business website for a rooftop solar installer serving Bhusawal, Jalgaon, Pune, Nashik and nearby regions.",
    href: "#pk-solar-power",
    status: "Live",
    techIcons: [
      { src: "/react_light.svg", alt: "React" },
      { src: "/nodejs.svg", alt: "Node.js" },
      { src: "/typescript.svg", alt: "TypeScript" },
    ],
    extraCount: 1,
    preview: (
      <div className="relative flex h-36 flex-col justify-between overflow-hidden bg-gradient-to-b from-[#1e3a5f] via-[#2b5278] to-[#111827] p-3.5 text-center">
        <div className="flex items-center justify-between text-[7px] text-white/75">
          <span className="font-semibold tracking-wide text-white">PK Solar</span>
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[6.5px] text-white">
            Get Free Quote
          </span>
        </div>
        <div className="z-10 my-auto">
          <p className="text-[13px] font-bold leading-tight text-white drop-shadow">
            Pay ₹0
            <br />
            Electricity Bills
            <br />
            for <span className="text-[#facc15]">lifetime</span>
          </p>
        </div>
        <div className="mx-auto flex w-4/5 items-end justify-center gap-1 opacity-75">
          <span className="h-3 w-12 rounded-t bg-[#0f172a]" />
          <span className="h-5 w-16 rounded-t bg-[#1e293b]" />
          <span className="h-3.5 w-10 rounded-t bg-[#0f172a]" />
        </div>
      </div>
    ),
  },
  {
    title: "Veloce Studio",
    subtitle: "Web Design & Development Agency",
    description:
      "The site for Veloce Studio, my freelance web design & development agency: services, selected work and client onboarding.",
    href: "#veloce-studio",
    status: "Live",
    techIcons: [
      { src: "/cib--next-js.svg", darkSrc: "/nextjs_icon_dark.svg", alt: "Next.js" },
      { src: "/react_light.svg", alt: "React" },
      { src: "/tailwindcss.svg", alt: "Tailwind CSS" },
    ],
    extraCount: 2,
    preview: (
      <div className="relative flex h-36 flex-col justify-between overflow-hidden bg-gradient-to-b from-[#f8f4ec] via-[#efe8da] to-[#e5dccb] p-3 text-center">
        <div className="mx-auto flex w-[92%] items-center justify-between rounded-full bg-[#171513] px-2.5 py-1 text-[6.5px] text-white/85 shadow">
          <span className="font-semibold tracking-wider text-white">VELOCE STUDIO</span>
          <span className="rounded-full bg-white px-1.5 py-0.5 text-[6px] font-semibold text-[#171513]">
            Book a Call
          </span>
        </div>
        <div className="my-auto px-2">
          <p className="font-title text-[12px] font-semibold tracking-wide text-[#5b1d1d]">
            WE BUILD
          </p>
          <p className="font-title text-[11px] italic leading-tight text-[#2b211c]">
            What People Remember
          </p>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            <span className="rounded-full bg-[#5b1d1d] px-2 py-0.5 text-[6.5px] font-medium text-white">
              Start a Project
            </span>
            <span className="rounded-full border border-black/20 px-2 py-0.5 text-[6.5px] text-[#2b211c]">
              Our Work
            </span>
          </div>
        </div>
        <div className="h-1" />
      </div>
    ),
  },
];

function ManekiNekoIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-9 w-9 sm:h-10 sm:w-10 shrink-0"
      aria-hidden="true"
    >
      {/* Ears */}
      <path d="M11 19 13 8l8 5z" fill="#f5efe4" stroke="#26201b" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M37 19 35 8l-8 5z" fill="#f5efe4" stroke="#26201b" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M13.3 15.5 14.3 10.5l4.2 2.8z" fill="#ef6b6b" />
      <path d="M34.7 15.5 33.7 10.5l-4.2 2.8z" fill="#ef6b6b" />
      {/* Body & Head */}
      <ellipse cx="24" cy="33" rx="12" ry="10.5" fill="#f5efe4" stroke="#26201b" strokeWidth="1.8" />
      <ellipse cx="24" cy="20" rx="13.5" ry="10.5" fill="#f5efe4" stroke="#26201b" strokeWidth="1.8" />
      {/* Raised left paw */}
      <path
        d="M12 24c-2.5-3.5-2-7.5 0-9 1.8-1.3 4 .5 4.2 3.8"
        fill="#f5efe4"
        stroke="#26201b"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Red collar + gold bell */}
      <path d="M14 27.5c6 2.5 14 2.5 20 0" fill="none" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="29.5" r="2.6" fill="#f59e0b" stroke="#26201b" strokeWidth="1.3" />
      {/* Koban coin */}
      <rect x="20" y="33.5" width="8" height="9" rx="2.5" fill="#fbbf24" stroke="#26201b" strokeWidth="1.4" />
      <path d="M22.5 36.5h3M22.5 39h3" stroke="#92400e" strokeWidth="1.2" strokeLinecap="round" />
      {/* Eyes, nose, whiskers */}
      <path d="M17.5 19c1-1.3 2.5-1.3 3.5 0" fill="none" stroke="#26201b" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M27 19c1-1.3 2.5-1.3 3.5 0" fill="none" stroke="#26201b" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="24" cy="21.5" r="1.2" fill="#ef4444" />
      <path d="M22 23.2c1 1 3 1 4 0" fill="none" stroke="#26201b" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function FreelanceSection() {
  return (
    <div id="freelance" className="mt-25 pb-4">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <ManekiNekoIcon />
        <h2 className="font-title text-2xl sm:text-[40px] font-semibold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
          Freelance Work
        </h2>
      </div>
      <p className="mt-2 text-xs sm:text-sm text-black/60 dark:text-white/55">
        Live sites shipped through Veloce Studio, from brief to production.
      </p>

      {/* Cards grid */}
      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2">
        {FREELANCE_ITEMS.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </div>
    </div>
  );
}
