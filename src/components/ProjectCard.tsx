import Image from "next/image";
import Link from "next/link";
import { Tooltip } from "@/components/Tooltip";

export interface ProjectItem {
  id?: string;
  title: string;
  subtitle: string;
  description: string;
  href: string;
  githubUrl?: string;
  status: string;
  techIcons: Array<{ src: string; darkSrc?: string; alt: string }>;
  extraCount?: number;
  preview: React.ReactNode;
}

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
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
export function ProjectCard({
  project,
  dataScrollReveal,
}: {
  project: ProjectItem;
  dataScrollReveal?: string;
}) {
  const isExternal = project.href.startsWith("http");
  const slug = project.id ?? toSlug(project.title);
  const caseStudyHref = `/projects/${slug}`;

  const previewFrame = (
    <>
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
    </>
  );

  const previewContainerClass =
    "relative block overflow-hidden rounded-2xl border border-black/10 bg-[#f4f4f5] px-4 pt-4 transition-colors duration-300 group-hover/card:border-black/25 dark:border-white/10 dark:bg-[#11100f] dark:group-hover/card:border-white/25";

  return (
    <div
      data-scroll-reveal={dataScrollReveal}
      data-cursor="hawkeye"
      className="group/card block"
    >
      {/* Preview container */}
      {isExternal ? (
        <a
          href={project.href}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="hawkeye"
          className={previewContainerClass}
        >
          {previewFrame}
        </a>
      ) : (
        <Link href={caseStudyHref} data-cursor="hawkeye" className={previewContainerClass}>
          {previewFrame}
        </Link>
      )}

      {/* Footer details — clicking description/title opens the case study page */}
      <div className="mt-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link href={caseStudyHref} data-cursor="pointer" className="min-w-0">
            <h3 className="font-title truncate text-lg sm:text-xl font-bold text-[#171717] dark:text-[#f5f0e6]">
              {project.title}
            </h3>
          </Link>

          <div className="flex shrink-0 items-center gap-2.5">
            {project.githubUrl ? (
              <Tooltip content="View on GitHub" focusableChild>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.title} on GitHub`}
                  data-cursor="pointer"
                  className="inline-flex items-center justify-center text-black/45 transition-colors duration-200 hover:text-[#2563EB] focus-visible:text-[#2563EB] dark:text-white/45 dark:hover:text-[#2563EB] dark:focus-visible:text-[#2563EB]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width={18}
                    height={18}
                    className="h-[18px] w-[18px] fill-current"
                    aria-hidden="true"
                  >
                    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.18-.02-2.14-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                  </svg>
                </a>
              </Tooltip>
            ) : null}

            <Link
              href={caseStudyHref}
              aria-label={`View ${project.title} case study`}
              data-cursor="pointer"
              className="inline-flex items-center justify-center"
            >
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
            </Link>
          </div>
        </div>

        <Link href={caseStudyHref} data-cursor="pointer" className="block">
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
        </Link>
      </div>
    </div>
  );
}
