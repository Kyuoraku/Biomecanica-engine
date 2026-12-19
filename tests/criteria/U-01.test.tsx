import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { CameraViewId } from "../../src/constants/cameraViews";
import { DEFAULT_EXERCISE, EXERCISE_IDS, EXERCISES } from "../../src/constants/exercises";
import { PERCENT, RADIANS_PER_DEGREE } from "../../src/constants/units";
import { DEFAULT_VISUAL_AIDS } from "../../src/constants/visualAids";
import { defaultExerciseParams, type ExerciseParams } from "../../src/exercise/exerciseParams";
import { createTranslator } from "../../src/i18n/createTranslator";
import es from "../../src/locales/es.json";
import { createCast } from "../../src/scene/actors/createCast";
import { App } from "../../src/ui/App";
import type { SceneMounter } from "../../src/ui/sceneMounter";
import { parseSceneConfig } from "../../src/url/sceneConfig";
import {
  HEAVY_LOAD_PERCENT,
  SHALLOW_DEPTH_DEG,
  SPEC_DEFAULT_LOADS,
  SPEC_EXERCISE_COUNT,
  SPEC_RANGES,
  UNLOADED_EXERCISES,
} from "../constants/exercisePanel";

function renderPanel() {
  const exercises: ExerciseParams[] = [];
  const views: CameraViewId[] = [];
  const mounter: SceneMounter = () => ({
    initialView: EXERCISES[DEFAULT_EXERCISE].defaultView,
    initialAids: DEFAULT_VISUAL_AIDS,
    initialExercise: defaultExerciseParams(DEFAULT_EXERCISE),
    setView: (view) => views.push(view),
    setAids() {},
    setExercise: (params) => exercises.push(params),
    dispose() {},
  });
  const translator = createTranslator({ document });
  act(() => {
    void translator.changeLanguage("es");
  });
  render(<App translator={translator} mountScene={mounter} />);
  const panel = screen.getByRole("region", { name: es.exercises.panel });
  return {
    exercises,
    views,
    select: within(panel).getByRole("combobox", { name: es.exercises.label }),
    range: () => panel.querySelector<HTMLInputElement>('input[name="range"]'),
    load: () => panel.querySelector<HTMLInputElement>('input[name="load"]'),
  };
}

function bottomOf(search: string) {
  const [member] = createCast(parseSceneConfig(search)).members;
  if (!member) {
    throw new Error("missing actor");
  }
  return member.poser.poseAt(1);
}

describe("U-01 Selector de ejercicio y parámetros", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("[U-01.1][feliz] cada ejercicio muestra su parámetro con el rango y el valor por defecto de la SPEC", () => {
    const { select, range } = renderPanel();
    expect(within(select).getAllByRole("option")).toHaveLength(SPEC_EXERCISE_COUNT);
    for (const exercise of EXERCISE_IDS) {
      fireEvent.change(select, { target: { value: exercise } });
      const slider = range();
      const spec = SPEC_RANGES[exercise];
      expect(Number(slider?.min)).toBe(spec.min);
      expect(Number(slider?.max)).toBe(spec.max);
      expect(Number(slider?.value)).toBe(spec.value);
      const label = es.exercises.range[EXERCISES[exercise].range.parameter];
      expect(slider?.closest("label")?.textContent).toContain(label);
    }
  });

  it("[U-01.1][triste] un recorrido fuera de rango o que no es un número se ajusta o vuelve al de defecto", () => {
    expect(parseSceneConfig("?ex=squatHigh&range=200").range).toBeCloseTo(
      SPEC_RANGES.squatHigh.max * RADIANS_PER_DEGREE,
    );
    expect(parseSceneConfig("?ex=hinge&range=5").range).toBeCloseTo(
      SPEC_RANGES.hinge.min * RADIANS_PER_DEGREE,
    );
    expect(parseSceneConfig("?ex=scapulaElevation&range=500").range).toBe(1);
    expect(parseSceneConfig("?ex=pelvicTilt&range=abc").range).toBeCloseTo(
      SPEC_RANGES.pelvicTilt.value * RADIANS_PER_DEGREE,
    );
    const { exercises, range } = renderPanel();
    const slider = range();
    if (!slider) {
      throw new Error("missing slider");
    }
    fireEvent.change(slider, { target: { value: "400" } });
    expect(Number(slider.value)).toBeLessThanOrEqual(SPEC_RANGES.squatHigh.max);
    for (const params of exercises) {
      expect(Math.round(params.range / RADIANS_PER_DEGREE)).toBeLessThanOrEqual(
        SPEC_RANGES.squatHigh.max,
      );
    }
  });

  it("[U-01.2][feliz] la carga aparece en sentadillas y bisagra con su valor por defecto", () => {
    const { select, load } = renderPanel();
    for (const [exercise, percent] of Object.entries(SPEC_DEFAULT_LOADS)) {
      fireEvent.change(select, { target: { value: exercise } });
      expect(Number(load()?.value)).toBe(percent);
      expect(load()?.closest("label")?.textContent).toContain(es.exercises.load);
    }
    expect(bottomOf("?ex=hinge&load=60").bar).not.toBeNull();
  });

  it("[U-01.2][triste] la carga no aparece en pelvis ni escápulas, y una carga en la URL no les pone barra", () => {
    const { select, load } = renderPanel();
    for (const exercise of UNLOADED_EXERCISES) {
      fireEvent.change(select, { target: { value: exercise } });
      expect(load()).toBeNull();
      const config = parseSceneConfig(`?ex=${exercise}&load=150`);
      expect(config.load).toBe(0);
      expect(bottomOf(`?ex=${exercise}&load=150`).bar).toBeNull();
    }
  });

  it("[U-01.3][feliz] cambiar un parámetro actualiza la escena y las lecturas", () => {
    const { exercises, range, load } = renderPanel();
    const slider = range();
    const loadSlider = load();
    if (!slider || !loadSlider) {
      throw new Error("missing slider");
    }
    fireEvent.change(slider, { target: { value: String(SHALLOW_DEPTH_DEG) } });
    fireEvent.change(loadSlider, { target: { value: String(HEAVY_LOAD_PERCENT) } });
    expect(exercises).toEqual([
      { exercise: DEFAULT_EXERCISE, range: SHALLOW_DEPTH_DEG * RADIANS_PER_DEGREE, load: 1 },
      {
        exercise: DEFAULT_EXERCISE,
        range: SHALLOW_DEPTH_DEG * RADIANS_PER_DEGREE,
        load: HEAVY_LOAD_PERCENT / PERCENT,
      },
    ]);
    const deep = createCast(parseSceneConfig("?ex=squatHigh&t=1&aids=labels"));
    const shallow = createCast(
      parseSceneConfig(`?ex=squatHigh&t=1&aids=labels&range=${SHALLOW_DEPTH_DEG}`),
    );
    const hip = (cast: typeof deep) => cast.labels().find((label) => label.id === "hipFlexion");
    expect(hip(shallow)?.value).toBeLessThan(hip(deep)?.value ?? 0);
    expect(bottomOf(`?ex=squatHigh&range=${SHALLOW_DEPTH_DEG}`).joints.hip.y).toBeGreaterThan(
      bottomOf("?ex=squatHigh").joints.hip.y,
    );
    expect(bottomOf(`?ex=squatHigh&load=${HEAVY_LOAD_PERCENT}`).angles.torsoRad).not.toBeCloseTo(
      bottomOf("?ex=squatHigh&load=0").angles.torsoRad,
      3,
    );
  });

  it("[U-01.3][triste] un parámetro cambia solo ese valor y la vista; otro ejercicio vuelve a sus valores por defecto", () => {
    const { exercises, views, select, range, load } = renderPanel();
    const loadSlider = load();
    if (!loadSlider) {
      throw new Error("missing slider");
    }
    fireEvent.change(loadSlider, { target: { value: String(HEAVY_LOAD_PERCENT) } });
    expect(exercises.at(-1)?.range).toBe(defaultExerciseParams(DEFAULT_EXERCISE).range);
    expect(views).toEqual([]);
    fireEvent.change(select, { target: { value: "pelvicTilt" } });
    expect(exercises.at(-1)).toEqual(defaultExerciseParams("pelvicTilt"));
    expect(views).toEqual([EXERCISES.pelvicTilt.defaultView]);
    fireEvent.change(select, { target: { value: "squatHigh" } });
    expect(Number(load()?.value)).toBe(SPEC_DEFAULT_LOADS.squatHigh);
    expect(Number(range()?.value)).toBe(SPEC_RANGES.squatHigh.value);
  });
});
