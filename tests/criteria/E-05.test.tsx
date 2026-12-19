import { act, fireEvent, render, screen } from "@testing-library/react";
import { Vector3 } from "three";
import { afterEach, describe, expect, it } from "vitest";
import {
  CAMERA_TRANSITION_MS,
  CAMERA_VIEW_IDS,
  CAMERA_VIEW_POSITIONS,
  type CameraViewId,
} from "../../src/constants/cameraViews";
import { DEFAULT_EXERCISE, EXERCISES, type ExerciseId } from "../../src/constants/exercises";
import { CAMERA_TARGET } from "../../src/constants/scene";
import { DEFAULT_VISUAL_AIDS } from "../../src/constants/visualAids";
import { defaultExerciseParams } from "../../src/exercise/exerciseParams";
import { createTranslator } from "../../src/i18n/createTranslator";
import es from "../../src/locales/es.json";
import { createCast } from "../../src/scene/actors/createCast";
import { createCamera } from "../../src/scene/camera/createCamera";
import { createCameraControls } from "../../src/scene/camera/createCameraControls";
import { createViewTransition } from "../../src/scene/camera/viewTransition";
import { App } from "../../src/ui/App";
import type { SceneMounter } from "../../src/ui/sceneMounter";
import { parseSceneConfig } from "../../src/url/sceneConfig";
import {
  EXPECTED_DEFAULT_VIEWS,
  HALF_TRANSITION_FRACTION,
  MANUAL_CAMERA_POSITION,
  PAST_TRANSITION_FACTOR,
  POSITION_PRECISION_DIGITS,
} from "../constants/cameraViews";

function rig(initial: CameraViewId = "threeQuarter") {
  const camera = createCamera(1, CAMERA_VIEW_POSITIONS[initial]);
  const controls = createCameraControls(camera, document.createElement("canvas"));
  return { camera, controls, transition: createViewTransition(camera, controls, initial) };
}

function expectAt(actual: Vector3, expected: { x: number; y: number; z: number }) {
  expect(actual.x).toBeCloseTo(expected.x, POSITION_PRECISION_DIGITS);
  expect(actual.y).toBeCloseTo(expected.y, POSITION_PRECISION_DIGITS);
  expect(actual.z).toBeCloseTo(expected.z, POSITION_PRECISION_DIGITS);
}

function renderWithViews() {
  const requested: CameraViewId[] = [];
  const mounter: SceneMounter = () => ({
    initialView: "lateral",
    initialAids: DEFAULT_VISUAL_AIDS,
    initialExercise: defaultExerciseParams(DEFAULT_EXERCISE),
    setView: (view) => requested.push(view),
    setAids() {},
    setExercise() {},
    dispose() {},
  });
  const translator = createTranslator({ document });
  act(() => {
    void translator.changeLanguage("es");
  });
  render(<App translator={translator} mountScene={mounter} />);
  return requested;
}

describe("E-05 Vistas rápidas de cámara", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("[E-05.1][feliz] cada botón lleva la cámara a su vista, con una transición suave", () => {
    const requested = renderWithViews();
    for (const view of CAMERA_VIEW_IDS) {
      const button = screen.getByRole("button", { name: es.views.names[view] });
      fireEvent.click(button);
      expect(button.getAttribute("aria-pressed")).toBe("true");
    }
    expect(requested).toEqual([...CAMERA_VIEW_IDS]);
    for (const view of CAMERA_VIEW_IDS) {
      const { camera, controls, transition } = rig(view === "lateral" ? "frontal" : "lateral");
      const start = camera.position.clone();
      transition.start(view, 0, false);
      transition.step(CAMERA_TRANSITION_MS * HALF_TRANSITION_FRACTION);
      const middle = camera.position.clone();
      const end = new Vector3(
        CAMERA_VIEW_POSITIONS[view].x,
        CAMERA_VIEW_POSITIONS[view].y,
        CAMERA_VIEW_POSITIONS[view].z,
      );
      expect(middle.distanceTo(start)).toBeGreaterThan(0);
      expect(middle.distanceTo(end)).toBeGreaterThan(0);
      expect(transition.moving).toBe(true);
      transition.step(CAMERA_TRANSITION_MS);
      expectAt(camera.position, CAMERA_VIEW_POSITIONS[view]);
      expectAt(controls.target, CAMERA_TARGET);
      expect(transition.moving).toBe(false);
      controls.dispose();
    }
  });

  it("[E-05.1][triste] en modo evidencia la vista cambia sin transición y los actores se reacomodan a la vista", () => {
    const { camera, controls, transition } = rig("lateral");
    transition.start("frontal", 0, true);
    expect(transition.moving).toBe(false);
    expectAt(camera.position, CAMERA_VIEW_POSITIONS.frontal);
    controls.dispose();
    const cast = createCast(parseSceneConfig("?b=longFemur&cam=lateral"));
    cast.arrange("frontal");
    for (const { actor } of cast.members) {
      expect(actor.rig.group.position.z).not.toBe(0);
      expect(actor.rig.group.position.x).toBeCloseTo(
        -actor.model.foot.midfoot,
        POSITION_PRECISION_DIGITS,
      );
    }
    const requested = renderWithViews();
    const lateral = screen.getByRole("button", { name: es.views.names.lateral });
    fireEvent.click(lateral);
    expect(
      screen.getAllByRole("button", { pressed: true }).map((button) => button.textContent),
    ).toEqual([es.views.names.lateral]);
    expect(requested).toEqual(["lateral"]);
  });

  it("[E-05.2][feliz] al elegir un ejercicio se aplica su vista por defecto", () => {
    for (const [exercise, view] of Object.entries(EXPECTED_DEFAULT_VIEWS)) {
      expect(parseSceneConfig(`?ex=${exercise}`).view).toBe(view);
      expect(EXERCISES[exercise as ExerciseId].defaultView).toBe(view);
    }
  });

  it("[E-05.2][triste] una vista pedida en la URL manda sobre la del ejercicio y una inválida no la pisa", () => {
    expect(parseSceneConfig("?ex=squatHigh&cam=posterior").view).toBe("posterior");
    expect(parseSceneConfig("?ex=scapulaRetraction&cam=diagonal").view).toBe("posterior");
    expect(parseSceneConfig("?ex=pelvicTilt&cam=").view).toBe("threeQuarter");
  });

  it("[E-05.3][feliz] después de una vista rápida se puede seguir rotando libremente", () => {
    const { camera, controls, transition } = rig("threeQuarter");
    transition.start("lateral", 0, false);
    transition.step(CAMERA_TRANSITION_MS);
    expect(controls.enableRotate).toBe(true);
    camera.position.set(
      MANUAL_CAMERA_POSITION.x,
      MANUAL_CAMERA_POSITION.y,
      MANUAL_CAMERA_POSITION.z,
    );
    transition.step(CAMERA_TRANSITION_MS * PAST_TRANSITION_FACTOR);
    expectAt(camera.position, MANUAL_CAMERA_POSITION);
    controls.dispose();
  });

  it("[E-05.3][triste] si se empieza a rotar durante la transición, la transición se corta y no pelea con el usuario", () => {
    const { camera, controls, transition } = rig("threeQuarter");
    transition.start("posterior", 0, false);
    transition.step(CAMERA_TRANSITION_MS * HALF_TRANSITION_FRACTION);
    transition.cancel();
    camera.position.set(
      MANUAL_CAMERA_POSITION.x,
      MANUAL_CAMERA_POSITION.y,
      MANUAL_CAMERA_POSITION.z,
    );
    transition.step(CAMERA_TRANSITION_MS);
    expect(transition.moving).toBe(false);
    expectAt(camera.position, MANUAL_CAMERA_POSITION);
    controls.dispose();
  });
});
