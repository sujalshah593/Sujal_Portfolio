"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Headphones } from "lucide-react";
import Image from "next/image";

export interface MusicTrack {
  title: string;
  artist: string;
  album?: string;
  src: string;
  artwork?: string;
}

export interface MusicPlayerProps {
  track: MusicTrack;
  className?: string;
}

const WAVEFORM_BARS = [
  0.22, 0.35, 0.55, 0.3, 0.72, 0.88, 0.45, 0.62, 0.95, 0.5, 0.4, 0.78, 0.65,
  0.32, 0.85, 0.92, 0.48, 0.7, 0.38, 0.6, 0.82, 0.44, 0.9, 0.52, 0.68, 0.36,
  0.76, 0.58, 0.84, 0.42, 0.66, 0.94, 0.5, 0.74, 0.34, 0.8, 0.56, 0.64, 0.46,
  0.88, 0.7, 0.38, 0.62, 0.52, 0.78, 0.4, 0.32, 0.24,
];

function getValidDuration(audio: HTMLAudioElement | null): number {
  if (!audio) return 0;
  const d = audio.duration;
  return Number.isFinite(d) && d > 0 ? d : 0;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function MiniWaveform({ playing }: { playing: boolean }) {
  const heights = [0.45, 0.9, 0.6, 0.8];
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      {heights.map((base, idx) => (
        <motion.span
          key={idx}
          className="w-[2px] rounded-full bg-[#60A5FA]"
          animate={
            playing
              ? {
                  height: [
                    `${Math.round(base * 14)}px`,
                    `${Math.round((idx % 2 === 0 ? 0.3 : 1) * 14)}px`,
                    `${Math.round(base * 14)}px`,
                  ],
                }
              : { height: "4px" }
          }
          transition={
            playing
              ? {
                  duration: 0.65 + idx * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </span>
  );
}

export function MusicPlayer({ track, className = "" }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const suppressClickRef = useRef(false);
  const isSeekingRef = useRef(false);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lastActiveBarRef = useRef(-1);
  const [expanded, setExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const isRafSyncingRef = useRef(false);
  useEffect(() => {
    isRafSyncingRef.current = isPlaying && expanded;
  }, [isPlaying, expanded]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const [liked, setLiked] = useState(false);
  const [repeat, setRepeat] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = repeat;
  }, [repeat]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const syncDuration = () => {
      const valid = getValidDuration(audio);
      if (valid > 0) {
        setDuration(valid);
      }
    };

    const onTimeUpdate = () => {
      syncDuration();
      if (!isSeekingRef.current && !isRafSyncingRef.current) {
        setCurrentTime(audio.currentTime || 0);
      }
    };
    const onPlay = () => {
      syncDuration();
      setIsPlaying(true);
    };
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      if (!audio.loop) {
        const valid = getValidDuration(audio);
        if (valid > 0) {
          setCurrentTime(valid);
        }
      }
    };

    // Sync immediately in case metadata loaded before listeners attached
    syncDuration();

    audio.addEventListener("loadedmetadata", syncDuration);
    audio.addEventListener("durationchange", syncDuration);
    audio.addEventListener("canplay", syncDuration);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", syncDuration);
      audio.removeEventListener("durationchange", syncDuration);
      audio.removeEventListener("canplay", syncDuration);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setCurrentTime(0);
    setDuration(getValidDuration(audio));
    setIsPlaying(!audio.paused);
  }, [track.src]);

  useEffect(() => {
    if (!isPlaying || !expanded) return;
    const audio = audioRef.current;
    if (!audio) return;

    let rafId = 0;
    let lastUiSync = 0;

    const updateWaveformBars = (time: number, dur: number) => {
      const ratio = dur > 0 ? Math.min(1, Math.max(0, time / dur)) : 0;
      const activeIdx = Math.floor(ratio * (WAVEFORM_BARS.length - 1));
      if (activeIdx === lastActiveBarRef.current) return;
      lastActiveBarRef.current = activeIdx;

      for (let i = 0; i < WAVEFORM_BARS.length; i++) {
        const el = barRefs.current[i];
        if (!el) continue;
        const active = i <= activeIdx;
        el.dataset.active = active ? "true" : "false";
      }
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const validDuration = getValidDuration(audio);
      const time = audio.currentTime || 0;
      updateWaveformBars(time, validDuration || duration);

      if (now - lastUiSync >= 1000) {
        lastUiSync = now;
        if (validDuration > 0) {
          setDuration((prev) => (prev !== validDuration ? validDuration : prev));
        }
        if (!isSeekingRef.current) {
          setCurrentTime(time);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (!document.hidden && !rafId) {
        lastUiSync = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(tick);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, expanded, duration]);

  const handleOpenAndPlay = useCallback(() => {
    setExpanded(true);
    const audio = audioRef.current;
    if (audio && audio.paused) {
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, []);

  const seekToRatio = useCallback(
    (ratio: number) => {
      const audio = audioRef.current;
      const effectiveDuration = getValidDuration(audio) || duration;
      if (!audio || effectiveDuration <= 0) return;
      const clamped = Math.min(1, Math.max(0, ratio));
      const nextTime = clamped * effectiveDuration;
      audio.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [duration]
  );

  const seekFromClientX = useCallback(
    (clientX: number, el: HTMLDivElement) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      seekToRatio((clientX - rect.left) / rect.width);
    },
    [seekToRatio]
  );

  const handleWaveformPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      isSeekingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      seekFromClientX(e.clientX, e.currentTarget);
    },
    [seekFromClientX]
  );

  const handleWaveformPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isSeekingRef.current) return;
      seekFromClientX(e.clientX, e.currentTarget);
    },
    [seekFromClientX]
  );

  const handleWaveformPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isSeekingRef.current) return;
      isSeekingRef.current = false;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    },
    []
  );

  const handleWaveformKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const audio = audioRef.current;
      if (!audio || !duration) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = Math.min(duration, audio.currentTime + 5);
        audio.currentTime = next;
        setCurrentTime(next);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const next = Math.max(0, audio.currentTime - 5);
        audio.currentTime = next;
        setCurrentTime(next);
      }
    },
    [duration]
  );

  const handleSkip = useCallback(
    (deltaSeconds: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      const max = duration || audio.duration || 0;
      const next = Math.min(max, Math.max(0, audio.currentTime + deltaSeconds));
      audio.currentTime = next;
      setCurrentTime(next);
    },
    [duration]
  );

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const nextVol = Number(e.target.value);
      setVolume(nextVol);
      if (nextVol > 0 && muted) {
        setMuted(false);
      }
    },
    [muted]
  );

  const clampOffset = useCallback((x: number, y: number) => {
    const el = playerContainerRef.current;
    if (!el || typeof window === "undefined") return { x, y };
    const rect = el.getBoundingClientRect();
    const baseLeft = rect.left - dragOffsetRef.current.x;
    const baseTop = rect.top - dragOffsetRef.current.y;
    const margin = 8;
    const minX = margin - baseLeft;
    const maxX = Math.max(minX, window.innerWidth - rect.width - margin - baseLeft);
    const minY = margin - baseTop;
    const maxY = Math.max(minY, window.innerHeight - rect.height - margin - baseTop);
    return {
      x: Math.min(maxX, Math.max(minX, x)),
      y: Math.min(maxY, Math.max(minY, y)),
    };
  }, []);

  const applyOffset = useCallback((x: number, y: number) => {
    dragOffsetRef.current = { x, y };
    if (playerContainerRef.current) {
      playerContainerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  }, []);

  useEffect(() => {
    const syncBounds = () => {
      const clamped = clampOffset(dragOffsetRef.current.x, dragOffsetRef.current.y);
      if (clamped.x !== dragOffsetRef.current.x || clamped.y !== dragOffsetRef.current.y) {
        applyOffset(clamped.x, clamped.y);
      }
    };
    const raf = window.requestAnimationFrame(syncBounds);
    window.addEventListener("resize", syncBounds, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncBounds);
    };
  }, [expanded, clampOffset, applyOffset]);

  const handleDragPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input[type="range"], [role="slider"]')) return;

      const startX = e.clientX;
      const startY = e.clientY;
      const originX = dragOffsetRef.current.x;
      const originY = dragOffsetRef.current.y;
      let dragged = false;

      const onMove = (moveEvent: PointerEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (!dragged && Math.hypot(dx, dy) > 5) {
          dragged = true;
          suppressClickRef.current = true;
        }
        if (dragged) {
          const clamped = clampOffset(originX + dx, originY + dy);
          applyOffset(clamped.x, clamped.y);
        }
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (dragged) {
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 0);
        }
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    [applyOffset, clampOffset]
  );

  const progress =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const progressRatio = progress / 100;

  return (
    <div
      ref={playerContainerRef}
      data-music-player="true"
      onPointerDown={handleDragPointerDown}
      onClickCapture={(e) => {
        if (suppressClickRef.current) {
          e.preventDefault();
          e.stopPropagation();
          suppressClickRef.current = false;
        }
      }}
      className={`fixed top-3 left-3 z-50 sm:top-4 sm:left-4 max-w-[calc(100vw-1.5rem)] select-none touch-none cursor-grab active:cursor-grabbing ${className}`.trim()}
    >
      {/* Single persistent audio instance — never auto-plays on load */}
      <audio ref={audioRef} src={track.src} preload="none" />

      <AnimatePresence mode="wait" initial={false}>
        {!expanded ? (
          <motion.button
            key="collapsed"
            type="button"
            onClick={handleOpenAndPlay}
            aria-label="Wanna listen to my favourite song? Expand and play"
            aria-expanded={false}
            initial={{ opacity: 0, scale: 0.94, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="group flex max-w-full cursor-pointer items-center gap-2.5 rounded-full border border-black/10 bg-white/85 px-3.5 py-2 text-left text-xs font-bold text-[#171717] shadow-sm backdrop-blur-md transition-colors hover:border-[#2563EB]/40 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:border-white/12 dark:bg-[#09090b]/90 dark:text-[#f5f0e6] dark:shadow-none dark:hover:border-[#2563EB]/50 dark:hover:bg-[#0c1220]/90"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full  text-[#2563EB]  ring-[#ffffff]  dark:text-[#ffffff] ">
              <Headphones size={13} strokeWidth={2} aria-hidden="true" />
            </span>

            <span className="truncate text-[11.5px] sm:text-xs text-[#171717]/90 dark:text-white/90">
              Wanna vibe?
            </span>

            {isPlaying ? (
              <MiniWaveform playing={isPlaying} />
            ) : (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white transition-transform duration-200 group-hover:scale-105">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 5.14v14l11-7-11-7Z" />
                </svg>
              </span>
            )}
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            role="region"
            aria-label="Music player"
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-[min(240px,calc(100vw-1.5rem))] rounded-2xl border border-black/10 bg-white/92 p-2.5 text-[#171717] shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-[#09090b]/95 dark:text-[#f5f0e6] dark:shadow-none"
          >
            {/* Album Artwork Card with overlaid controls + metadata */}
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl bg-[#111216]">
              {track.artwork ? (
                <Image
                  src={track.artwork}
                  alt={track.title}
                  fill
                  sizes="240px"
                  className="object-cover"
                  priority
                />
              ) : null}

              {/* Top-left collapse button */}
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Collapse music player"
                aria-expanded={true}
                className="absolute top-2 left-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white/90 backdrop-blur-md transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* Top-right volume button + popover */}
              <div className="absolute top-2 right-2 flex items-center gap-1.5">
                {showVolume && (
                  <div className="flex items-center rounded-full bg-black/65 px-2 py-1 backdrop-blur-md">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={muted ? 0 : volume}
                      onChange={handleVolumeChange}
                      aria-label="Volume"
                      className="h-1 w-14 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#2563EB]"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setShowVolume((v) => !v)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setMuted((m) => !m);
                  }}
                  aria-label="Adjust volume"
                  aria-expanded={showVolume}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white/90 backdrop-blur-md transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  {muted || volume === 0 ? (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                      <path d="m22 9-6 6m0-6 6 6" />
                    </svg>
                  ) : (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Bottom-left Track Title & Artist */}
              <div className="absolute inset-x-2 bottom-2 rounded-lg bg-black/65 px-2 py-1 backdrop-blur-sm">
                <p className="truncate text-sm font-bold leading-tight text-white">
                  {track.title}
                </p>
                <p className="truncate text-[11px] text-white/75">
                  {track.artist}
                  {track.album ? ` • ${track.album}` : ""}
                </p>
              </div>
            </div>

            {/* Interactive Waveform Seek Bar */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Seek audio position"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              onPointerDown={handleWaveformPointerDown}
              onPointerMove={handleWaveformPointerMove}
              onPointerUp={handleWaveformPointerUp}
              onPointerCancel={handleWaveformPointerUp}
              onKeyDown={handleWaveformKeyDown}
              className="mt-2.5 flex h-6 cursor-pointer touch-none select-none items-center justify-between gap-[2px] rounded-md px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              {WAVEFORM_BARS.map((bar, idx) => {
                const barRatio = idx / (WAVEFORM_BARS.length - 1);
                const isActive = barRatio <= progressRatio;
                const baseScale = Math.max(0.15, bar * 0.9);
                const altScale = Math.max(0.15, (1 - bar * 0.55) * 0.95);
                return (
                  <motion.span
                    key={idx}
                    ref={(node) => {
                      barRefs.current[idx] = node;
                    }}
                    data-active={isActive ? "true" : "false"}
                    className="h-[22px] w-[2px] origin-center rounded-full bg-black/15 transition-colors duration-150 data-[active=true]:bg-[#2563EB] dark:bg-white/20 dark:data-[active=true]:bg-[#60A5FA]"
                    animate={
                      isPlaying
                        ? { scaleY: [baseScale, altScale, baseScale] }
                        : { scaleY: baseScale }
                    }
                    transition={
                      isPlaying
                        ? {
                            duration: 0.7 + (idx % 6) * 0.1,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }
                        : { duration: 0.2 }
                    }
                  />
                );
              })}
            </div>

            {/* Timestamps */}
            <div className="mt-1 flex items-center justify-between px-0.5 text-[10px] tabular-nums text-black/50 dark:text-white/45">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            {/* Bottom Controls Row */}
            <div className="mt-2 flex items-center justify-between gap-1.5">
              {/* Like button */}
              <button
                type="button"
                onClick={() => setLiked((l) => !l)}
                aria-label={liked ? "Unlike song" : "Like song"}
                aria-pressed={liked}
                className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                  liked
                    ? "border-[#2563EB]/40 bg-[#2563EB]/10 text-[#2563EB] dark:border-[#2563EB]/50 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                    : "border-black/10 bg-black/[0.03] text-black/65 hover:border-black/20 hover:text-black dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70 dark:hover:border-white/20 dark:hover:text-white"
                }`}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill={liked ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
              </button>

              {/* Center transport pill */}
              <div className="flex items-center gap-0.5 rounded-full border border-black/10 bg-black/[0.03] px-1.5 py-0.5 dark:border-white/10 dark:bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => seekToRatio(0)}
                  aria-label="Restart song"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-black/55 transition hover:text-black focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:text-white/60 dark:hover:text-white"
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m18 14 4 4-4 4" />
                    <path d="m18 2 4 4-4 4" />
                    <path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" />
                    <path d="M2 6h1.972a4 4 0 0 1 3.6 2.2" />
                    <path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => handleSkip(-10)}
                  aria-label="Rewind 10 seconds"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-black/75 transition hover:text-black focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:text-white/80 dark:hover:text-white"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19 20 9 12l10-8v16ZM5 19V5h2v14H5Z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? "Pause song" : "Play song"}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#2563EB] text-white transition hover:bg-[#1d4ed8] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                >
                  {isPlaying ? (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </svg>
                  ) : (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M8 5.14v14l11-7-11-7Z" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSkip(10)}
                  aria-label="Forward 10 seconds"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-black/75 transition hover:text-black focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:text-white/80 dark:hover:text-white"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="m5 4 10 8-10 8V4Zm14 1v14h-2V5h2Z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setRepeat((r) => !r)}
                  aria-label={repeat ? "Disable repeat" : "Enable repeat"}
                  aria-pressed={repeat}
                  className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-[#2563EB] ${
                    repeat
                      ? "text-[#2563EB] dark:text-[#60A5FA]"
                      : "text-black/55 hover:text-black dark:text-white/60 dark:hover:text-white"
                  }`}
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m17 2 4 4-4 4" />
                    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
                    <path d="m7 22-4-4 4-4" />
                    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
                  </svg>
                </button>
              </div>

              {/* Right mute/unmute button */}
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Unmute" : "Mute"}
                className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                  muted
                    ? "border-[#2563EB]/40 bg-[#2563EB]/10 text-[#2563EB] dark:border-[#2563EB]/50 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                    : "border-black/10 bg-black/[0.03] text-black/65 hover:border-black/20 hover:text-black dark:border-white/10 dark:bg-white/[0.03] dark:text-white/70 dark:hover:border-white/20 dark:hover:text-white"
                }`}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MusicPlayer;
