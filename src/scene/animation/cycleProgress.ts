import { ANIMATION_CYCLE_SECONDS, MILLISECONDS_PER_SECOND } from "../../constants/animation";

export function progressAtPhase(phase: number): number {
  return 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
}

export function phaseForProgress(progress: number): number {
  return Math.acos(1 - 2 * progress) / (2 * Math.PI);
}

export function progressAtTime(startProgress: number, elapsedMs: number): number {
  const elapsedCycles = elapsedMs / MILLISECONDS_PER_SECOND / ANIMATION_CYCLE_SECONDS;
  return progressAtPhase(phaseForProgress(startProgress) + elapsedCycles);
}
