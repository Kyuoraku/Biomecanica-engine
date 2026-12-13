import { describe, expect, it } from "vitest";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { ANIMATION_CYCLE_SECONDS, MILLISECONDS_PER_SECOND } from "../../src/constants/animation";
import { PRESETS } from "../../src/constants/presets";
import { createExercisePoser } from "../../src/scene/actors/exercisePose";
import { progressAtTime } from "../../src/scene/animation/cycleProgress";
import { parseSceneConfig } from "../../src/url/sceneConfig";
import {
  ANIMATED_BOTTOM_SEARCH,
  BOTTOM_PAUSED_SEARCH,
  DEFAULT_CONFIG,
  HALF_CYCLE_FRACTION,
  INVALID_SEARCH,
  OUT_OF_RANGE_TIMES,
  PROGRESS_PRECISION_DIGITS,
  PROGRESS_SAMPLES,
} from "../constants/urlState";

const CYCLE_MS = ANIMATION_CYCLE_SECONDS * MILLISECONDS_PER_SECOND;

describe("S-04 Estado en la URL y modo evidencia", () => {
  it("[S-04.1][feliz] ?ex=squatHigh&t=1&anim=0 es la sentadilla con barra alta, pausada en el punto más bajo", () => {
    const config = parseSceneConfig(BOTTOM_PAUSED_SEARCH);
    expect(config).toMatchObject({ exercise: "squatHigh", progress: 1, animate: false });
    const poser = createExercisePoser(buildModel(PRESETS[config.modelA]), config.exercise);
    const bottom = poser.poseAt(config.progress);
    expect(poser.grip).toBe("highBar");
    for (const progress of PROGRESS_SAMPLES) {
      expect(poser.poseAt(progress).joints.hip.y).toBeGreaterThan(bottom.joints.hip.y);
    }
  });

  it("[S-04.1][triste] sin anim=0 la misma URL no queda pausada: a medio ciclo vuelve arriba", () => {
    const config = parseSceneConfig(ANIMATED_BOTTOM_SEARCH);
    expect(config.animate).toBe(true);
    expect(progressAtTime(config.progress, 0)).toBeCloseTo(1, PROGRESS_PRECISION_DIGITS);
    expect(progressAtTime(config.progress, CYCLE_MS * HALF_CYCLE_FRACTION)).toBeCloseTo(
      0,
      PROGRESS_PRECISION_DIGITS,
    );
    expect(progressAtTime(config.progress, CYCLE_MS)).toBeCloseTo(1, PROGRESS_PRECISION_DIGITS);
  });

  it("[S-04.3][feliz] parámetros inválidos se ignoran y se usan los valores por defecto", () => {
    expect(parseSceneConfig(INVALID_SEARCH)).toEqual({ ...DEFAULT_CONFIG, animate: true });
    expect(parseSceneConfig("")).toEqual({ ...DEFAULT_CONFIG, animate: true });
  });

  it("[S-04.3][triste] un instante fuera de rango se ajusta al límite y uno vacío usa el de defecto", () => {
    for (const { search, progress } of OUT_OF_RANGE_TIMES) {
      expect(parseSceneConfig(search).progress).toBe(progress);
    }
  });
});
