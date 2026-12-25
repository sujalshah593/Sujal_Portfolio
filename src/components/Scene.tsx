"use client";

import { TempleNightScene } from "@/shaders/temple-night/TempleNightScene";
import "@/shaders/threeui.css";

export type SceneProps = {
  paused?: boolean;
};

export function Scene({ paused = false }: SceneProps) {
  return (
    <div className="shader-frame">
      <TempleNightScene
        variant="temple-night"
        paused={paused}
      />
    </div>
  );
}
