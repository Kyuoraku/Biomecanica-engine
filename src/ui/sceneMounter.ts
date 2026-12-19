import { createContext } from "react";
import type { LabelSink } from "../scene/hud/labelSink";
import type { MountedScene } from "../scene/mountScene";

export type SceneMounter = (
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  labels: LabelSink,
) => MountedScene;

export const SceneMounterContext = createContext<SceneMounter | null>(null);
