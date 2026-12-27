"use client";

export type ProjectViewMode = "grid" | "list";

const VIEW_OPTIONS: Array<{
  id: ProjectViewMode;
  label: string;
  ariaLabel: string;
  icon: React.ReactNode;
}> = [
  {
    id: "list",
    label: "List",
    ariaLabel: "List view",
    icon: (
      <svg viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "grid",
    label: "Grid",
    ariaLabel: "Grid view",
    icon: (
      <svg viewBox="0 0 20 20" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3" y="3" width="6.5" height="6.5" rx="1" />
        <rect x="11.5" y="3" width="6.5" height="6.5" rx="1" />
        <rect x="3" y="11.5" width="6.5" height="6.5" rx="1" />
        <rect x="11.5" y="11.5" width="6.5" height="6.5" rx="1" />
      </svg>
    ),
  },
];

export function ProjectViewToggle({
  view,
  onChange,
}: {
  view: ProjectViewMode;
  onChange: (next: ProjectViewMode) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {VIEW_OPTIONS.map(({ id, label, ariaLabel, icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-label={ariaLabel}
          aria-pressed={view === id}
          className={`group relative inline-flex cursor-pointer select-none items-center justify-center rounded-md p-1.5 transition ${
            view === id
              ? "text-[#171717] dark:text-white"
              : "text-black/35 hover:text-black/70 dark:text-white/35 dark:hover:text-white/75"
          }`}
        >
          <span
            role="tooltip"
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg bg-[#171717] px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 dark:bg-[#f3efe6] dark:text-[#171717]"
          >
            {label}
          </span>
          {icon}
        </button>
      ))}
    </div>
  );
}
