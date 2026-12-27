"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import Dock, { type DockItemData } from "@/components/Dock";
import { usePageTransition } from "@/components/PageTransition";
const SayHiDialog = dynamic(
  () => import("@/components/SayHiDialog").then((m) => m.SayHiDialog),
  { ssr: false }
);
const BookCallDialog = dynamic(
  () => import("@/components/BookCallDialog").then((m) => m.BookCallDialog),
  { ssr: false }
);
const CommandPaletteDialog = dynamic(
  () => import("@/components/CommandPaletteDialog").then((m) => m.CommandPaletteDialog),
  { ssr: false }
);
import { useThemeToggle } from "@/components/ThemeToggle";

const scrollToId = (id?: string) => {
  if (!id) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

export function PortfolioDock() {
  const pathname = usePathname();
  const { navigateWithTransition } = usePageTransition();
  const { resolvedTheme } = useTheme();
  const { toggleTheme } = useThemeToggle({ variant: "circle", start: "center" });
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isBookCallOpen, setIsBookCallOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsContactOpen(false);
        setIsBookCallOpen(false);
        setIsSearchOpen((prev) => !prev);
      }
    };
    const handleOpenSayHi = () => {
      setIsSearchOpen(false);
      setIsBookCallOpen(false);
      setIsContactOpen(true);
    };
    const handleOpenBookCall = () => {
      setIsSearchOpen(false);
      setIsContactOpen(false);
      setIsBookCallOpen(true);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-say-hi", handleOpenSayHi);
    window.addEventListener("open-book-call", handleOpenBookCall);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-say-hi", handleOpenSayHi);
      window.removeEventListener("open-book-call", handleOpenBookCall);
    };
  }, []);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const isLight = mounted && resolvedTheme === "light";

  const navigateToSection = (id?: string) => {
    if (pathname !== "/") {
      navigateWithTransition(id ? `/#${id}` : "/");
      return;
    }
    scrollToId(id);
  };

  const items: DockItemData[] = [
    {
      label: "Home",
      active: pathname === "/",
      onClick: () => navigateToSection(),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
      ),
    },
    {
      label: "Projects",
      active: pathname === "/projects",
      onClick: () => navigateToSection("projects"),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />
        </svg>
      ),
    },
    {
      label: "Freelance Work",
      onClick: () => navigateToSection("freelance"),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
    },
    {
      label: "Resume",
      onClick: () => window.open("/Sujal-Shah-Resume.pdf", "_blank", "noopener,noreferrer"),
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 12h-5M15 8h-5M19 17V5a2 2 0 0 0-2-2H4" />
          <path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />
        </svg>
      ),
    },
    {
      label: "Say hi",
      onClick: () => {
        setIsSearchOpen(false);
        setIsContactOpen((prev) => !prev);
      },
      className: isContactOpen
        ? isLight
          ? "[--dock-tile:#171717] [--dock-tile-edge:#171717] [--dock-ink:#ffffff]"
          : "[--dock-tile:#ffffff] [--dock-tile-edge:#ffffff] [--dock-ink:#09090b]"
        : undefined,
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="10" r="3" />
          <path d="M7 20.66V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.66" />
        </svg>
      ),
    },
    {
      label: "Search",
      onClick: () => {
        setIsContactOpen(false);
        setIsSearchOpen((prev) => !prev);
      },
      className: isSearchOpen
        ? isLight
          ? "[--dock-tile:#171717] [--dock-tile-edge:#171717] [--dock-ink:#ffffff]"
          : "[--dock-tile:#ffffff] [--dock-tile-edge:#ffffff] [--dock-ink:#09090b]"
        : undefined,
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      ),
    },
    { separator: true },
    {
      label: isLight ? "Dark mode" : "Light mode",
      onClick: toggleTheme,
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <SayHiDialog
        open={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        isLight={isLight}
      />
      <BookCallDialog
        open={isBookCallOpen}
        onClose={() => setIsBookCallOpen(false)}
        isLight={isLight}
      />
      <CommandPaletteDialog
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        isLight={isLight}
        onToggleTheme={toggleTheme}
        onOpenSayHi={() => {
          setIsSearchOpen(false);
          setIsContactOpen(true);
        }}
        onNavigateSection={navigateToSection}
        onNavigateRoute={(path) => navigateWithTransition(path)}
      />
      <div
        data-portfolio-dock="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-24 [&>*]:pointer-events-auto"
      >
          <Dock
          items={items}
          theme={isLight ? "light" : "dark"}
          baseItemSize={45}
          magnification={56}
          panelHeight={55}
          gap={5}
          roundness={1}
          distance={160}
          showIndicators={false}
          className="!rounded-full"
          style={
            {
              "--dock-tile": isLight ? "rgba(24, 24, 27, 0.04)" : "rgba(255, 255, 255, 0.05)",
              "--dock-tile-edge": isLight ? "rgba(24, 24, 27, 0.14)" : "rgba(255, 255, 255, 0.18)",
              ...(!isLight && {
                "--dock-label": "#ffffff",
                "--dock-label-ink": "#000000",
              }),
            } as React.CSSProperties
          }
        />
      </div>
    </>
  );
}
