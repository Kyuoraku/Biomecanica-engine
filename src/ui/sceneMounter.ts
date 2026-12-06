import { createContext } from "react";
import type { MountedScene } from "../scene/mountScene";

export type SceneMounter = (container: HTMLElement, canvas: HTMLCanvasElement) => MountedScene;

export const SceneMounterContext = createContext<SceneMounter | null>(null);
