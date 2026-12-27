"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useScrollReveal } from "@/components/ScrollReveal";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionsResponse {
  total?: { lastYear?: number };
  contributions?: ContributionDay[];
}

interface GitHubEvent {
  type?: string;
  created_at?: string;
  repo?: { name?: string };
}

interface GitHubRepo {
  name?: string;
  created_at?: string;
  pushed_at?: string;
}

interface LastPushInfo {
  repo: string;
  ago: string;
}

interface HoveredDay {
  date: string;
  count: number;
  repos: string[];
  x: number;
  y: number;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-[#e7e4de] dark:bg-[#202020] text-[#171717] dark:text-white/95",
  1: "bg-[#172554] text-white/95",
  2: "bg-[#1E40AF] text-white/95",
  3: "bg-[#2563EB] text-white/95",
  4: "bg-[#60A5FA] text-[#0f172a]",
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
];

const REFRESH_INTERVAL_MS = 15 * 60 * 1000;
const VISIBILITY_REFETCH_COOLDOWN_MS = 5 * 60 * 1000;

function isRateLimited(res: Response): boolean {
  return (
    res.status === 403 ||
    res.status === 429 ||
    res.headers.get("x-ratelimit-remaining") === "0"
  );
}

function formatRelativeTime(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function computeStats(contributions: ContributionDay[], apiTotal?: number) {
  const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));
  let longestStreak = 0;
  let currentStreak = 0;
  let prevDayMs: number | null = null;
  let activeDays = 0;
  let busiestDay = 0;
  let sumTotal = 0;

  for (const item of sorted) {
    sumTotal += item.count;
    if (item.count > busiestDay) busiestDay = item.count;

    const [y, m, d] = item.date.split("-").map(Number);
    const dayMs = Date.UTC(y, m - 1, d);

    if (item.count > 0) {
      activeDays += 1;
      if (prevDayMs !== null && dayMs - prevDayMs === 86_400_000) {
        currentStreak += 1;
      } else {
        currentStreak = 1;
      }
      if (currentStreak > longestStreak) longestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
    prevDayMs = dayMs;
  }

  return {
    longestStreak,
    activeDays,
    busiestDay,
    totalContributions: typeof apiTotal === "number" ? apiTotal : sumTotal,
    sorted,
  };
}

function buildCalendarWeeks(sorted: ContributionDay[]) {
  if (sorted.length === 0) return { weeks: [] as Array<Array<ContributionDay | null>>, monthLabels: [] as Array<{ weekIndex: number; label: string }> };

  const firstParts = sorted[0].date.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(firstParts[0], firstParts[1] - 1, firstParts[2])).getUTCDay();

  const padded: Array<ContributionDay | null> = [
    ...Array<null>(firstWeekday).fill(null),
    ...sorted,
  ];

  const weeks: Array<Array<ContributionDay | null>> = [];
  for (let i = 0; i < padded.length; i += 7) {
    const slice = padded.slice(i, i + 7);
    while (slice.length < 7) slice.push(null);
    weeks.push(slice);
  }

  const monthLabels: Array<{ weekIndex: number; label: string }> = [];
  let lastMonth = -1;
  let lastLabelWeek = -4;

  weeks.forEach((week, weekIndex) => {
    const firstValid = week.find((d): d is ContributionDay => d !== null);
    if (!firstValid) return;
    const [, m, dayOfMonth] = firstValid.date.split("-").map(Number);
    const month = m - 1;
    if (month !== lastMonth) {
      // Skip partial opening stub at week 0 so the first full month isn't crowded out
      const isTinyOpeningStub = weekIndex === 0 && dayOfMonth > 15;
      if (!isTinyOpeningStub && weekIndex - lastLabelWeek >= 3) {
        monthLabels.push({ weekIndex, label: MONTH_NAMES[month] ?? "" });
        lastLabelWeek = weekIndex;
      }
      lastMonth = month;
    }
  });

  return { weeks, monthLabels };
}

export function GitHubActivitySection({
  username = "sujalshah593",
}: {
  username?: string;
}) {
  const [contributions, setContributions] = useState<ContributionDay[]>([]);
  const [apiTotal, setApiTotal] = useState<number | undefined>(undefined);
  const [lastPush, setLastPush] = useState<LastPushInfo | null>(null);
  const [newReposByDate, setNewReposByDate] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<HoveredDay | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inFlightRef = useRef(false);
  const lastFetchAtRef = useRef(0);

  useScrollReveal(sectionRef, {
    selector: '[data-scroll-reveal="github-header"]',
    stagger: 0.1,
  });

  useScrollReveal(sectionRef, {
    selector: '[data-scroll-reveal="github-content"]',
    stagger: 0.1,
    enabled: !loading && contributions.length > 0,
  });

  const fetchActivity = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    lastFetchAtRef.current = Date.now();
    try {
      const [contribRes, eventsRes, reposRes] = await Promise.allSettled([
        fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
          { cache: "no-store" }
        ),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/events/public`,
          { cache: "no-store" }
        ),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=created&per_page=100`,
          { cache: "no-store" }
        ),
      ]);

      if (contribRes.status !== "fulfilled" || !contribRes.value.ok) {
        if (contribRes.status === "fulfilled" && isRateLimited(contribRes.value)) {
          throw new Error("GitHub rate limit reached. Showing last loaded activity.");
        }
        throw new Error("Could not load GitHub contribution data.");
      }

      const contribJson = (await contribRes.value.json()) as ContributionsResponse;
      const days = Array.isArray(contribJson.contributions) ? contribJson.contributions : [];
      setContributions(days);
      setApiTotal(contribJson.total?.lastYear);

      let partialError: string | null = null;

      // Optional GitHub API: Last push event
      let pushInfo: LastPushInfo | null = null;
      if (eventsRes.status === "fulfilled" && eventsRes.value.ok) {
        const events = (await eventsRes.value.json()) as GitHubEvent[];
        if (Array.isArray(events)) {
          const pushEvent = events.find((e) => e.type === "PushEvent") ?? events[0];
          if (pushEvent?.repo?.name && pushEvent.created_at) {
            const shortRepo = pushEvent.repo.name.includes("/")
              ? pushEvent.repo.name.split("/")[1]
              : pushEvent.repo.name;
            pushInfo = {
              repo: shortRepo,
              ago: formatRelativeTime(pushEvent.created_at),
            };
          }
        }
      } else if (eventsRes.status === "fulfilled" && isRateLimited(eventsRes.value)) {
        partialError = "GitHub rate limit reached. Showing last loaded details.";
      } else {
        partialError = "Could not refresh latest GitHub events.";
      }

      // Optional GitHub API: New repos map (and fallback for last push if events empty)
      if (reposRes.status === "fulfilled" && reposRes.value.ok) {
        const repos = (await reposRes.value.json()) as GitHubRepo[];
        if (Array.isArray(repos)) {
          const byDate: Record<string, string[]> = {};
          let latestPushedRepo: GitHubRepo | null = null;

          for (const repo of repos) {
            if (repo.created_at && repo.name) {
              const dateKey = repo.created_at.slice(0, 10);
              if (!byDate[dateKey]) byDate[dateKey] = [];
              byDate[dateKey].push(repo.name);
            }
            if (
              repo.pushed_at &&
              repo.name &&
              (!latestPushedRepo?.pushed_at || repo.pushed_at > latestPushedRepo.pushed_at)
            ) {
              latestPushedRepo = repo;
            }
          }
          setNewReposByDate(byDate);

          if (!pushInfo && latestPushedRepo?.name && latestPushedRepo.pushed_at) {
            pushInfo = {
              repo: latestPushedRepo.name,
              ago: formatRelativeTime(latestPushedRepo.pushed_at),
            };
          }
        }
      } else if (reposRes.status === "fulfilled" && isRateLimited(reposRes.value)) {
        partialError = "GitHub rate limit reached. Showing last loaded details.";
      } else if (!partialError) {
        partialError = "Could not refresh latest GitHub repositories.";
      }

      if (pushInfo) {
        setLastPush(pushInfo);
      }

      setError(partialError);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load GitHub activity.");
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      void fetchActivity();
    }, 0);
    const interval = window.setInterval(() => {
      void fetchActivity();
    }, REFRESH_INTERVAL_MS);
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchAtRef.current >= VISIBILITY_REFETCH_COOLDOWN_MS
      ) {
        void fetchActivity();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchActivity]);

  const stats = useMemo(
    () => computeStats(contributions, apiTotal),
    [contributions, apiTotal]
  );

  const { weeks, monthLabels } = useMemo(
    () => buildCalendarWeeks(stats.sorted),
    [stats.sorted]
  );

  // Scroll horizontally to the latest week on smaller screens once loaded
  useEffect(() => {
    if (weeks.length === 0) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = scrollContainerRef.current;
      if (el) {
        el.scrollLeft = el.scrollWidth - el.clientWidth;
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [weeks.length]);

  const handleDayHover = (
    event: React.MouseEvent<HTMLDivElement>,
    day: ContributionDay,
    repos: string[]
  ) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const wrapperRect = wrapper.getBoundingClientRect();
    const cellRect = event.currentTarget.getBoundingClientRect();
    setHoveredDay({
      date: day.date,
      count: day.count,
      repos,
      x: cellRect.left - wrapperRect.left + cellRect.width / 2,
      y: cellRect.top - wrapperRect.top,
    });
  };

  return (
    <section
      id="github-activity"
      ref={sectionRef}
      className="mt-16 pb-16 text-[#171717] dark:text-[#f5f0e6]"
    >
      {/* Top header */}
      <div data-scroll-reveal="github-header" className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/worldcup_trophy_no_bg.webp"
              alt=""
              width={64}
              height={64}
              className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 object-contain"
              aria-hidden="true"
            />
            <h2 className="font-title  text-2xl sm:text-[38px] font-bold tracking-tight text-[#171717] dark:text-[#f5f0e6]">
              GitHub Activity
            </h2>
          </div>
          <p className="mt-1.5 text-xs sm:text-[13px] text-black/55 dark:text-white/55">
            <span className="font-medium text-[#171717] dark:text-white/85">{username}</span>&apos;s proof of progress
          </p>
        </div>

        <div className="text-right">
          <a
            href={`https://github.com/${encodeURIComponent(username)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="pointer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#171717] transition hover:text-black dark:text-[#f5f0e6] dark:hover:text-white"
          >
            <span>View Profile</span>
            <span aria-hidden="true">↗</span>
          </a>
          {lastPush && (
            <p className="mt-1 text-[11px] sm:text-xs text-black/50 dark:text-white/50">
              Last push to <span className="font-medium text-[#171717] dark:text-white/85">{lastPush.repo}</span>
              <span className="block text-black/45 dark:text-white/45">{lastPush.ago}</span>
            </p>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="mt-8 space-y-6" aria-busy="true" aria-label="Loading GitHub activity">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-16 animate-pulse rounded-lg bg-black/[0.04] dark:bg-white/[0.04]" />
            ))}
          </div>
          <div className="h-36 animate-pulse rounded-xl bg-black/[0.04] dark:bg-white/[0.04]" />
        </div>
      )}

      {/* Error State (when contributions fail and no cached data exists) */}
      {!loading && error && contributions.length === 0 && (
        <div className="mt-8 rounded-xl border border-black/10 bg-black/[0.03] p-6 text-center dark:border-white/10 dark:bg-white/[0.03]">
          <p className="text-xs sm:text-sm text-black/70 dark:text-white/70">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void fetchActivity();
            }}
            className="mt-3 rounded-lg border border-black/15 bg-black/5 px-3.5 py-1.5 text-xs font-medium text-[#171717] transition hover:border-black/30 hover:bg-black/10 dark:border-white/15 dark:bg-white/5 dark:text-white/85 dark:hover:border-white/30 dark:hover:bg-white/10"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats + Calendar */}
      {!loading && contributions.length > 0 && (
        <>
          {error && (
            <p
              role="status"
              className="mt-3 text-xs text-amber-700 dark:text-amber-400/90"
            >
              {error}
            </p>
          )}
          {/* 4 Stat Columns */}
          <div className="mt-8 grid grid-cols-2 border-black/10 dark:border-white/10 lg:grid-cols-4 lg:divide-x lg:divide-black/10 dark:lg:divide-white/10">
            <div data-scroll-reveal="github-content" className="border-b border-r border-black/10 py-3 pr-4 dark:border-white/10 lg:border-b-0 lg:border-r-0">
              <p className="text-xs text-black/50 dark:text-white/50">Longest streak</p>
              <p className="mt-1.5 font-mincho text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#f5f0e6]">
                {stats.longestStreak}{" "}
                <span className="font-sans text-xs text-black/50 dark:text-white/50">days</span>
              </p>
            </div>

            <div data-scroll-reveal="github-content" className="border-b border-black/10 py-3 pl-4 dark:border-white/10 lg:border-b-0 lg:px-6">
              <p className="text-xs text-black/50 dark:text-white/50">Active days</p>
              <p className="mt-1.5 font-mincho text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#f5f0e6]">
                {stats.activeDays}
              </p>
            </div>

            <div data-scroll-reveal="github-content" className="border-r border-black/10 py-3 pr-4 dark:border-white/10 lg:border-r-0 lg:px-6">
              <p className="text-xs text-black/50 dark:text-white/50">Busiest day</p>
              <p className="mt-1.5 font-mincho text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#f5f0e6]">
                {stats.busiestDay}
              </p>
            </div>

            <div data-scroll-reveal="github-content" className="py-3 pl-4 lg:pl-6">
              <p className="text-xs text-black/50 dark:text-white/50">Total contributions</p>
              <p className="mt-1.5 font-mincho text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#f5f0e6]">
                {stats.totalContributions.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Contribution Calendar */}
          <div ref={wrapperRef} data-scroll-reveal="github-content" className="relative mt-7">
            {/* Hover tooltip */}
            {hoveredDay && (
              <div
                role="tooltip"
                style={{ left: hoveredDay.x, top: hoveredDay.y }}
                className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border border-black/15 bg-[#171717] px-2.5 py-1.5 text-[11px] text-black shadow-xl dark:border-white/15 dark:bg-white"
              >
                <p className="font-medium">
                  {hoveredDay.count === 0
                    ? "No contributions"
                    : `${hoveredDay.count} contribution${hoveredDay.count === 1 ? "" : "s"}`}
                </p>
                <p className="text-[10px] text-white dark:text-black">{formatDisplayDate(hoveredDay.date)}
                </p>
                {hoveredDay.repos.length > 0 && (
                  <p className="mt-0.5 text-[10px] text-[#fbbf24]">
                    ✨ New repo: {hoveredDay.repos.join(", ")}
                  </p>
                )}
              </div>
            )}

            <div
              ref={scrollContainerRef}
              className="overflow-x-auto pb-2"
              onMouseLeave={() => setHoveredDay(null)}
            >
              <div className="inline-block min-w-full">
                {/* Month labels */}
                <div className="mb-2 flex gap-[4px] sm:gap-[2.5px] text-[10px] text-black/50 dark:text-white/50">
                  {weeks.map((_, weekIdx) => {
                    const monthLabel = monthLabels.find((m) => m.weekIndex === weekIdx);
                    return (
                      <div
                        key={`month-${weekIdx}`}
                        className="relative h-4 w-[14px] shrink-0 sm:w-[10.5px]"
                      >
                        {monthLabel && (
                          <span className="absolute top-0 left-0 whitespace-nowrap">
                            {monthLabel.label}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Weeks grid */}
                <div className="flex gap-[4px] sm:gap-[2.5px]">
                  {weeks.map((week, weekIdx) => (
                    <div key={weekIdx} className="flex flex-col gap-[4px] sm:gap-[2.5px]">
                      {week.map((day, dayIdx) => {
                        if (!day) {
                          return (
                            <span
                              key={`empty-${weekIdx}-${dayIdx}`}
                              className="h-[14px] w-[14px] sm:h-[10.5px] sm:w-[10.5px]"
                            />
                          );
                        }

                        const repos = newReposByDate[day.date] ?? [];
                        const hasNewRepo = repos.length > 0;
                        const levelClass = LEVEL_CLASSES[day.level] ?? LEVEL_CLASSES[0];

                        return (
                          <div
                            key={day.date}
                            onMouseEnter={(e) => handleDayHover(e, day, repos)}
                            onMouseLeave={() => setHoveredDay(null)}
                            className={`flex h-[14px] w-[14px] cursor-default items-center justify-center rounded-full text-[7.5px] font-semibold leading-none transition-transform duration-150 hover:scale-125 sm:h-[10.5px] sm:w-[10.5px] sm:text-[6.5px] ${levelClass}`}
                            aria-label={`${formatDisplayDate(day.date)}: ${day.count} contributions${
                              hasNewRepo ? `, new repo ${repos.join(", ")}` : ""
                            }`}
                          >
                            {hasNewRepo ? (
                              <span className="text-[8px] leading-none sm:text-[7px]" aria-hidden="true">
                                ✨
                              </span>
                            ) : day.count > 0 ? (
                              <span>{day.count > 99 ? "99+" : day.count}</span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-col items-center gap-1.5 text-[11px] text-black/55 dark:text-white/55">
              <div className="flex flex-wrap items-center justify-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span>Less</span>
                  <div className="flex items-center gap-1">
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                      <span
                        key={lvl}
                        className={`h-2.5 w-2.5 rounded-full ${LEVEL_CLASSES[lvl]}`}
                      />
                    ))}
                  </div>
                  <span>More</span>
                </div>
                <span className="inline-flex items-center gap-1">
                  <span aria-hidden="true">✨</span>
                  <span>New repo</span>
                </span>
              </div>

              <p className="text-xs text-black/55 dark:text-white/55">
                <span className="font-semibold text-[#171717] dark:text-[#f5f0e6]">
                  {stats.totalContributions.toLocaleString()}
                </span>{" "}
                contributions in the last year
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
