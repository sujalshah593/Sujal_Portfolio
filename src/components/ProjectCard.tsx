import Image from "next/image";

export interface ProjectItem {
  title: string;
  subtitle: string;
  description: string;
  href: string;
  status: string;
  techIcons: Array<{ src: string; darkSrc?: string; alt: string }>;
  extraCount?: number;
  preview: React.ReactNode;
}

function ProjectTechIcon({
  src,
  darkSrc,
  alt,
}: {
  src: string;
  darkSrc?: string;
  alt: string;
}) {
  if (darkSrc) {
    return (
      <>
        <Image
          src={src}
          alt={alt}
          width={14}
          height={14}
          className="h-3.5 w-3.5 object-contain dark:hidden"
        />
        <Image
          src={darkSrc}
          alt={alt}
          width={14}
          height={14}
          className="hidden h-3.5 w-3.5 object-contain dark:block"
        />
      </>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={14}
      height={14}
      className="h-3.5 w-3.5 object-contain"
    />
  );
}

/** Shared card used for both Projects and Freelance Work sections. */
export function ProjectCard({ project }: { project: ProjectItem }) {
  const isExternal = project.href.startsWith("http");

  return (
    <a
      href={project.href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      data-cursor="pointer"
      className="group/card block"
    >
      {/* Preview container */}
      <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-[#f4f4f5] px-4 pt-4 transition-colors duration-300 group-hover/card:border-black/25 dark:border-white/10 dark:bg-[#11100f] dark:group-hover/card:border-white/25">
        <div className="text-center">
          <h3 className="font-title text-lg sm:text-xl font-normal text-[#171717] dark:text-[#f5f0e6]">
            {project.title}
          </h3>
          <p className="mt-0.5 text-[11px] text-black/55 dark:text-white/55">
            {project.subtitle}
          </p>
        </div>

        {/* Browser frame */}
        <div className="mt-3 overflow-hidden rounded-t-xl border border-b-0 border-black/15 bg-white shadow-xl transition-transform duration-300 group-hover/card:-translate-y-1 dark:border-white/15 dark:bg-[#09090b]">
          <div className="flex h-4 items-center gap-1 bg-[#e5e5e5] px-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#eab308]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
          </div>
          {project.preview}
        </div>

        <span className="pointer-events-none absolute right-2.5 bottom-1.5 text-[9px] text-white/55">
          @sujal
        </span>
      </div>

      {/* Footer details */}
      <div className="mt-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-title text-lg sm:text-xl font-bold text-[#171717] dark:text-[#f5f0e6]">
            {project.title}
          </h3>
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4 shrink-0 text-black/45 transition-transform duration-200 group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 group-hover/card:text-black dark:text-white/45 dark:group-hover/card:text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
          >
            <path d="M6 14 14 6M8 6h6v6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs sm:text-[13px] leading-relaxed text-black/60 dark:text-white/55">
          {project.description}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center">
            <div className="flex -space-x-1.5">
              {project.techIcons.map((icon) => (
                <span
                  key={icon.alt}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-black/10 bg-white p-1 dark:border-white/15 dark:bg-[#141312]"
                >
                  <ProjectTechIcon src={icon.src} darkSrc={icon.darkSrc} alt={icon.alt} />
                </span>
              ))}
            </div>
            {project.extraCount ? (
              <span className="ml-2 text-[11px] text-black/45 dark:text-white/45">
                +{project.extraCount} more
              </span>
            ) : null}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-medium text-[#2563EB] dark:border-[#1E3A5F] dark:bg-[#0C1729] dark:text-[#60A5FA]">
            <span className="h-1.5 w-1.5 rounded-lg bg-[#3B82F6]" />
            {project.status}
          </span>
        </div>
      </div>
    </a>
  );
}
