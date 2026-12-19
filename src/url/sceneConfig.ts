import { CAMERA_VIEW_IDS, type CameraViewId } from "../constants/cameraViews";
import {
  DEFAULT_EXERCISE,
  EXERCISES,
  type ExerciseId,
  RANGE_UNIT_SIZE,
} from "../constants/exercises";
import { DEFAULT_MODEL_A_PRESET, PRESET_IDS, type PresetId } from "../constants/presets";
import {
  ANIMATION_OFF_VALUE,
  DEFAULT_PROGRESS,
  SIDE_BY_SIDE_OFF_VALUE,
  URL_PARAMS,
} from "../constants/url";
import {
  AIDS_LIST_SEPARATOR,
  DEFAULT_VISUAL_AIDS,
  VISUAL_AID_IDS,
  type VisualAids,
} from "../constants/visualAids";
import { exerciseLoad, exerciseRange } from "../exercise/exerciseParams";

export type SceneConfig = {
  exercise: ExerciseId;
  progress: number;
  animate: boolean;
  modelA: PresetId;
  modelB: PresetId | null;
  view: CameraViewId;
  sideBySide: boolean;
  aids: VisualAids;
  range: number;
  load: number;
};

function isExercise(value: string | null): value is ExerciseId {
  return value !== null && Object.hasOwn(EXERCISES, value);
}

function isPreset(value: string | null): value is PresetId {
  return value !== null && (PRESET_IDS as readonly string[]).includes(value);
}

function isView(value: string | null): value is CameraViewId {
  return value !== null && (CAMERA_VIEW_IDS as readonly string[]).includes(value);
}

function parseProgress(value: string | null): number {
  if (value === null || value.trim() === "") {
    return DEFAULT_PROGRESS;
  }
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : DEFAULT_PROGRESS;
}

function parseAids(value: string | null): VisualAids {
  if (value === null) {
    return DEFAULT_VISUAL_AIDS;
  }
  const requested = new Set(value.split(AIDS_LIST_SEPARATOR).map((item) => item.trim()));
  return Object.fromEntries(VISUAL_AID_IDS.map((id) => [id, requested.has(id)])) as VisualAids;
}

function parseNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") {
    return undefined;
  }
  return Number(value);
}

function scaled(value: number | undefined, unitSize: number): number | undefined {
  return value === undefined ? undefined : value * unitSize;
}

export function parseSceneConfig(search: string): SceneConfig {
  const params = new URLSearchParams(search);
  const exercise = params.get(URL_PARAMS.exercise);
  const modelA = params.get(URL_PARAMS.modelA);
  const modelB = params.get(URL_PARAMS.modelB);
  const view = params.get(URL_PARAMS.camera);
  const exerciseId = isExercise(exercise) ? exercise : DEFAULT_EXERCISE;
  return {
    exercise: exerciseId,
    progress: parseProgress(params.get(URL_PARAMS.time)),
    animate: params.get(URL_PARAMS.animate) !== ANIMATION_OFF_VALUE,
    modelA: isPreset(modelA) ? modelA : DEFAULT_MODEL_A_PRESET,
    modelB: isPreset(modelB) ? modelB : null,
    view: isView(view) ? view : EXERCISES[exerciseId].defaultView,
    sideBySide: params.get(URL_PARAMS.sideBySide) !== SIDE_BY_SIDE_OFF_VALUE,
    aids: parseAids(params.get(URL_PARAMS.aids)),
    range: exerciseRange(
      exerciseId,
      scaled(
        parseNumber(params.get(URL_PARAMS.range)),
        RANGE_UNIT_SIZE[EXERCISES[exerciseId].range.unit],
      ),
    ),
    load: exerciseLoad(
      exerciseId,
      scaled(parseNumber(params.get(URL_PARAMS.load)), RANGE_UNIT_SIZE.percent),
    ),
  };
}
