"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import SideRays from "@/components/SideRays";

export function BackgroundRays() {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const isLight = mounted && resolvedTheme === "light";

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <SideRays
        rayColor1={isLight ? "#9597ef" : "#FFC46B"}
        rayColor2={isLight ? "#5c5af6" : "#96c8ff"}
        origin="top-right"
        speed={2.5}
        intensity={2}
        spread={2}
        density={5}
        followMouse={true}
        lightMode={isLight}
        opacity={isLight ? 0.85 : 0.9}
        maxDevicePixelRatio={1.5}
      />
    </div>
  );
}
