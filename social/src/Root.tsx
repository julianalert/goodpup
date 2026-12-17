import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import { FPS, H, W, type ReelProps } from "./types";

const empty: ReelProps = {
  id: "empty",
  duration: 3,
  series: "PawCraft",
  shots: [],
  elements: [{ type: "hook", from: 0, to: 3, lines: ["One *reel*", "a day"] }],
  captions: null,
  words: [],
  voice: null,
  music: null,
  sounds: [],
};

export const Root: React.FC = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={FPS * 3}
    defaultProps={empty}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.ceil(props.duration * FPS)) })}
  />
);
