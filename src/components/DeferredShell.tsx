"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePreloaderStage } from "@/components/PlayStorePreloader";

const CustomCursor = dynamic(
  () => import("@/components/CustomCursor").then((m) => m.CustomCursor),
  { ssr: false }
);
const BackgroundRays = dynamic(
  () => import("@/components/BackgroundRays").then((m) => m.BackgroundRays),
  { ssr: false }
);
const MusicPlayer = dynamic(
  () => import("@/registry/ui/music-player").then((m) => m.MusicPlayer),
  { ssr: false }
);

function scheduleIdle(cb: () => void, delayMs: number): () => void {
  const win = window as Window & {
    requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  let idleId: number | undefined;
  const timer = window.setTimeout(() => {
    if (win.requestIdleCallback) {
      idleId = win.requestIdleCallback(cb, { timeout: 500 });
    } else {
      cb();
    }
  }, delayMs);

  return () => {
    window.clearTimeout(timer);
    if (idleId !== undefined) {
      win.cancelIdleCallback?.(idleId);
    }
  };
}

export function DeferredShell() {
  const stage = usePreloaderStage();
  const [cursorReady, setCursorReady] = useState(false);
  const [raysReady, setRaysReady] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);

  // Defer custom cursor until after initial paint
  useEffect(() => scheduleIdle(() => setCursorReady(true), 120), []);

  // Stagger BackgroundRays and MusicPlayer during installation so neither blocks
  // initial load, the Install click frame, or the Open liquid ripple transition.
  useEffect(() => {
    if (stage === "idle") return undefined;

    const isAlreadyOpened = stage === "opened";
    const cancelRays = raysReady
      ? undefined
      : scheduleIdle(() => setRaysReady(true), isAlreadyOpened ? 60 : 1400);
    const cancelPlayer = playerReady
      ? undefined
      : scheduleIdle(() => setPlayerReady(true), isAlreadyOpened ? 120 : 2800);

    return () => {
      cancelRays?.();
      cancelPlayer?.();
    };
  }, [stage, raysReady, playerReady]);

  return (
    <>
      {cursorReady ? <CustomCursor /> : null}
      {raysReady ? <BackgroundRays /> : null}
      {playerReady ? (
        <MusicPlayer
          track={{
            title: "Straight Up",
            artist: "Karan Aujla",
            album: "Single",
            src: "/audio/song.mp3",
            artwork: "/audio/cover.jpg",
          }}
        />
      ) : null}
    </>
  );
}
