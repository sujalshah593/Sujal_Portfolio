"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Box,
  Calendar,
  Check,
  Copy,
  FileText,
  Hash,
  Home,
  Mail,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";

const CONTACT_EMAIL = "sujalshah593@gmail.com";

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  onSelect: () => void;
  closeOnSelect?: boolean;
}

interface CommandPaletteDialogProps {
  open: boolean;
  onClose: () => void;
  isLight: boolean;
  onToggleTheme: () => void;
  onOpenSayHi: () => void;
  onNavigateSection: (id?: string) => void;
  onNavigateRoute: (path: string) => void;
}

export function CommandPaletteDialog({
  open,
  onClose,
  isLight,
  onToggleTheme,
  onOpenSayHi,
  onNavigateSection,
  onNavigateRoute,
}: CommandPaletteDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const handleOpenChangeReset = () => {
    setQuery("");
    setActiveIndex(0);
  };

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open]);

  const items: CommandItem[] = useMemo(() => {
    const handleCopyEmail = async () => {
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 1800);
      } catch {
        // Clipboard API may be unavailable
      }
    };

    const handleToggleSounds = () => {
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      document.querySelectorAll("audio").forEach((audio) => {
        audio.muted = nextMuted;
      });
    };

    const actionItems: CommandItem[] = [
      {
        id: "action-theme",
        group: "Actions",
        label: isLight ? "Lights off" : "Lights on",
        hint: "toggle theme",
        icon: isLight ? (
          <Moon className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ),
        onSelect: onToggleTheme,
      },
      {
        id: "action-sounds",
        group: "Actions",
        label: isMuted ? "Unmute sounds" : "Mute sounds",
        hint: "music, hover & click sounds",
        icon: isMuted ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        ),
        onSelect: handleToggleSounds,
        closeOnSelect: false,
      },
      {
        id: "action-book-call",
        group: "Actions",
        label: "Book a call",
        icon: <Calendar className="h-4 w-4" aria-hidden="true" />,
        onSelect: () => onNavigateSection("contact"),
      },
      {
        id: "action-say-hi",
        group: "Actions",
        label: "Say hi",
        hint: "send a message",
        icon: <Mail className="h-4 w-4" aria-hidden="true" />,
        onSelect: onOpenSayHi,
        closeOnSelect: false,
      },
      {
        id: "action-copy-email",
        group: "Actions",
        label: copiedEmail ? "Copied email!" : "Copy email",
        hint: CONTACT_EMAIL,
        icon: copiedEmail ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        ),
        onSelect: handleCopyEmail,
        closeOnSelect: false,
      },
    ];

    const pageItems: CommandItem[] = [
      {
        id: "page-home",
        group: "Pages",
        label: "Home",
        icon: <Home className="h-4 w-4" aria-hidden="true" />,
        onSelect: () => onNavigateRoute("/"),
      },
      {
        id: "page-projects",
        group: "Pages",
        label: "All projects",
        icon: <Box className="h-4 w-4" aria-hidden="true" />,
        onSelect: () => onNavigateRoute("/projects"),
      },
      {
        id: "page-resume",
        group: "Pages",
        label: "Resume",
        hint: "PDF",
        icon: <FileText className="h-4 w-4" aria-hidden="true" />,
        onSelect: () => onNavigateSection("contact"),
      },
    ];

    const projectItems: CommandItem[] = PROJECTS.map((project) => ({
      id: `project-${project.id}`,
      group: "Projects",
      label: project.title,
      hint: project.subtitle,
      icon: <Box className="h-4 w-4" aria-hidden="true" />,
      onSelect: () => {
        if (project.href.startsWith("http")) {
          window.open(project.href, "_blank", "noopener,noreferrer");
        } else {
          onNavigateSection("projects");
        }
      },
    }));

    const infoItems: CommandItem[] = [
      { id: "info-projects", label: "Projects", sectionId: "projects" },
      { id: "info-tech-stack", label: "Tech stack", sectionId: "tech-stack" },
      { id: "info-experience", label: "Experience", sectionId: "experience" },
      { id: "info-freelance", label: "Freelance work", sectionId: "freelance" },
      { id: "info-education", label: "Education", sectionId: "education" },
      { id: "info-problem-solving", label: "Problem solving", sectionId: "find-me" },
      { id: "info-github", label: "GitHub activity", sectionId: "github-activity" },
    ].map((entry) => ({
      id: entry.id,
      group: "Info",
      label: entry.label,
      icon: <Hash className="h-4 w-4" aria-hidden="true" />,
      onSelect: () => onNavigateSection(entry.sectionId),
    }));

    const elsewhereItems: CommandItem[] = [
      {
        id: "ext-github",
        label: "GitHub",
        hint: "sujalshah593",
        href: "https://github.com/sujalshah593",
      },
      {
        id: "ext-linkedin",
        label: "LinkedIn",
        hint: "sujal-shah13",
        href: "https://www.linkedin.com/in/sujal-shah13/",
      },
      {
        id: "ext-x",
        label: "X",
        hint: "@Sujal_Shah0098",
        href: "https://x.com/Sujal_Shah0098",
      },
    ].map((ext) => ({
      id: ext.id,
      group: "Elsewhere",
      label: ext.label,
      hint: ext.hint,
      icon: <ArrowUpRight className="h-4 w-4" aria-hidden="true" />,
      onSelect: () => {
        window.open(ext.href, "_blank", "noopener,noreferrer");
      },
    }));

    return [
      ...actionItems,
      ...pageItems,
      ...projectItems,
      ...infoItems,
      ...elsewhereItems,
    ];
  }, [
    copiedEmail,
    isLight,
    isMuted,
    onNavigateRoute,
    onNavigateSection,
    onOpenSayHi,
    onToggleTheme,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [items, query]);

  const groupedItems = useMemo(() => {
    const groups: { name: string; entries: { item: CommandItem; flatIndex: number }[] }[] = [];
    const map = new Map<string, { item: CommandItem; flatIndex: number }[]>();

    filteredItems.forEach((item, flatIndex) => {
      let bucket = map.get(item.group);
      if (!bucket) {
        bucket = [];
        map.set(item.group, bucket);
        groups.push({ name: item.group, entries: bucket });
      }
      bucket.push({ item, flatIndex });
    });

    return groups;
  }, [filteredItems]);

  const executeItem = (item: CommandItem) => {
    item.onSelect();
    if (item.closeOnSelect !== false) {
      handleOpenChangeReset();
      onClose();
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleOpenChangeReset();
        onClose();
        return;
      }

      if (filteredItems.length === 0) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % filteredItems.length;
          itemRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev - 1 + filteredItems.length) % filteredItems.length;
          itemRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (event.key === "Enter") {
        const chosen = filteredItems[activeIndex];
        if (chosen) {
          event.preventDefault();
          executeItem(chosen);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, filteredItems, activeIndex, onClose]);

  const handleClose = () => {
    handleOpenChangeReset();
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="command-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleClose}
            className="fixed inset-0 z-[38] bg-black/25 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          <motion.div
            key="command-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.8 }}
            className={`fixed bottom-[4px] left-1/2 z-[39] w-[min(450px,calc(100vw-24px))] -translate-x-1/2 origin-bottom rounded-[24px] pb-[78px] backdrop-blur-2xl ${
              isLight
                ? "border border-black/12 bg-white/92 text-[#171717] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_24px_60px_rgba(0,0,0,0.16)]"
                : "border border-white/[0.12] bg-[#0a0a0c]/88 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),0_24px_60px_rgba(0,0,0,0.82)]"
            }`}
          >
            <div className="font-sans">
              {/* Search bar */}
              <div
                className={`flex items-center gap-2.5 border-b px-4 py-3 ${
                  isLight ? "border-black/10" : "border-white/[0.08]"
                }`}
              >
                <Search
                  className={`h-4 w-4 shrink-0 ${
                    isLight ? "text-black/45" : "text-white/45"
                  }`}
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Type a command or search..."
                  className={`w-full bg-transparent text-[14px] outline-none ${
                    isLight
                      ? "text-[#171717] placeholder:text-black/40"
                      : "text-white placeholder:text-white/45"
                  }`}
                />
                <button
                  type="button"
                  onClick={handleClose}
                  className={`shrink-0 cursor-pointer rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                    isLight
                      ? "border-black/12 bg-black/[0.04] text-black/55 hover:text-black"
                      : "border-white/[0.12] bg-white/[0.05] text-white/55 hover:text-white"
                  }`}
                >
                  esc
                </button>
              </div>

              {/* Scrollable command list */}
              <div
                className={`max-h-[320px] overflow-y-auto px-2 py-2 ${
                  isLight
                    ? "[scrollbar-color:rgba(0,0,0,0.18)_transparent]"
                    : "[scrollbar-color:rgba(255,255,255,0.18)_transparent]"
                } [scrollbar-width:thin]`}
              >
                {groupedItems.length === 0 ? (
                  <p
                    className={`py-8 text-center text-[13px] ${
                      isLight ? "text-black/45" : "text-white/45"
                    }`}
                  >
                    No results found.
                  </p>
                ) : (
                  groupedItems.map((group, groupIdx) => (
                    <div key={group.name} className={groupIdx > 0 ? "mt-2" : undefined}>
                      <div
                        className={`px-2.5 py-1 text-[11px] font-medium ${
                          isLight ? "text-black/45" : "text-white/40"
                        }`}
                      >
                        {group.name}
                      </div>
                      <div className="space-y-0.5">
                        {group.entries.map(({ item, flatIndex }) => {
                          const isActive = flatIndex === activeIndex;
                          return (
                            <button
                              key={item.id}
                              ref={(node) => {
                                itemRefs.current[flatIndex] = node;
                              }}
                              type="button"
                              onMouseEnter={() => setActiveIndex(flatIndex)}
                              onClick={() => executeItem(item)}
                              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-2.5 py-2 text-left text-[13.5px] transition-colors ${
                                isActive
                                  ? isLight
                                    ? "bg-black/[0.07] text-[#171717]"
                                    : "bg-white/[0.09] text-white"
                                  : isLight
                                    ? "text-black/80 hover:bg-black/[0.05]"
                                    : "text-white/85 hover:bg-white/[0.06]"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className={`shrink-0 ${
                                    isActive
                                      ? isLight
                                        ? "text-[#171717]"
                                        : "text-white"
                                      : isLight
                                        ? "text-black/50"
                                        : "text-white/55"
                                  }`}
                                >
                                  {item.icon}
                                </span>
                                <span className="truncate font-medium">{item.label}</span>
                              </span>

                              {item.hint ? (
                                <span
                                  className={`max-w-[235px] shrink-0 truncate text-[12px] ${
                                    isLight ? "text-black/45" : "text-white/45"
                                  }`}
                                >
                                  {item.hint}
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-[3px] left-1/2 h-[3px] w-11 -translate-x-1/2 rounded-full border ${
                isLight
                  ? "border-black/15 bg-black/5"
                  : "border-white/15 bg-white/5"
              }`}
            />
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
