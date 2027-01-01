import { act, fireEvent, render, screen } from "@testing-library/react";
import { PerspectiveCamera } from "three";
import { afterEach, describe, expect, it } from "vitest";
import { sagittalReadouts } from "../../src/biomechanics/readouts/sagittalReadouts";
import { DEFAULT_EXERCISE } from "../../src/constants/exercises";
import {
  CAMERA_FAR_M,
  CAMERA_FOV_DEG,
  CAMERA_NEAR_M,
  CAMERA_TARGET,
} from "../../src/constants/scene";
import {
  COMPENSATION_LABEL_BACK_OFFSET_M,
  COMPENSATION_LABEL_DROP_M,
  SCENE_LABEL_ATTRIBUTE,
  SCENE_LABEL_VALUE_ATTRIBUTE,
  type SceneLabelId,
} from "../../src/constants/sceneLabels";
import { CENTIMETERS_PER_METER, RADIANS_PER_DEGREE } from "../../src/constants/units";
import { DEFAULT_VISUAL_AIDS, type VisualAids } from "../../src/constants/visualAids";
import { defaultExerciseParams } from "../../src/exercise/exerciseParams";
import { createTranslator } from "../../src/i18n/createTranslator";
import es from "../../src/locales/es.json";
import { createCast } from "../../src/scene/actors/createCast";
import { type ActorLabel, projectLabels, projectPoint } from "../../src/scene/hud/projectLabels";
import { App } from "../../src/ui/App";
import { createDomLabelSink } from "../../src/ui/hud/createDomLabelSink";
import type { SceneMounter } from "../../src/ui/sceneMounter";
import { parseSceneConfig } from "../../src/url/sceneConfig";
import {
  BEHIND_CAMERA_POSITION,
  COMPENSATING_SEARCH,
  LABEL_VALUE_PRECISION_DIGITS,
  LABELS_ON,
  ORBIT_CAMERA_POSITIONS,
  SCREEN_PRECISION_DIGITS,
  UPRIGHT_FRONT_SQUAT_SEARCH,
  VIEWPORT,
} from "../constants/sceneLabels";
import { PRESET_SAMPLES, PROGRESS_SAMPLES, SQUATS } from "../constants/visualAids";

const LABELED_AIDS: VisualAids = { ...DEFAULT_VISUAL_AIDS, labels: true };

function labeled(search: string) {
  return parseSceneConfig(`${search}${LABELS_ON}`);
}

function cameraAt(position: { x: number; y: number; z: number }): PerspectiveCamera {
  const camera = new PerspectiveCamera(
    CAMERA_FOV_DEG,
    VIEWPORT.width / VIEWPORT.height,
    CAMERA_NEAR_M,
    CAMERA_FAR_M,
  );
  camera.position.set(position.x, position.y, position.z);
  camera.lookAt(CAMERA_TARGET.x, CAMERA_TARGET.y, CAMERA_TARGET.z);
  camera.updateMatrixWorld();
  return camera;
}

function find(labels: readonly ActorLabel[], id: SceneLabelId, actor = 0): ActorLabel | undefined {
  return labels.find((label) => label.id === id && label.actor === actor);
}

function renderWithToggle(initialAids: VisualAids) {
  const requested: VisualAids[] = [];
  const mounter: SceneMounter = () => ({
    initialView: "lateral",
    initialAids,
    initialExercise: defaultExerciseParams(DEFAULT_EXERCISE),
    setView() {},
    setAids: (aids) => requested.push(aids),
    setExercise() {},
    dispose() {},
  });
  const translator = createTranslator({ document });
  act(() => {
    void translator.changeLanguage("es");
  });
  render(<App translator={translator} mountScene={mounter} />);
  return { requested, button: screen.getByRole("button", { name: es.labelsToggle }) };
}

function labelLayer(): HTMLElement {
  const layer = document.createElement("div");
  document.body.append(layer);
  return layer;
}

describe("E-07 Etiquetas en la escena", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("[E-07.1][feliz] las etiquetas siguen a su punto al rotar la cámara", () => {
    const cast = createCast(labeled("?ex=squatHigh&b=longFemur&t=0.8&cam=lateral"));
    const labels = cast.labels();
    cast.members.forEach(({ poser, overlays }, actor) => {
      const knee = poser.poseAt(0.8).joints.knee;
      const anchor = find(labels, "kneeFlexion", actor)?.anchor;
      expect(anchor?.x).toBeCloseTo(knee.x + overlays.object.position.x, SCREEN_PRECISION_DIGITS);
      expect(anchor?.y).toBeCloseTo(knee.y + overlays.object.position.y, SCREEN_PRECISION_DIGITS);
      expect(anchor?.z).toBeCloseTo(overlays.object.position.z, SCREEN_PRECISION_DIGITS);
    });
    const layer = labelLayer();
    const sink = createDomLabelSink(layer, createTranslator({ language: "es" }));
    const screens = ORBIT_CAMERA_POSITIONS.map((position) => {
      const camera = cameraAt(position);
      const projected = projectLabels(labels, camera, VIEWPORT.width, VIEWPORT.height);
      sink.show(projected);
      for (const label of projected) {
        const expected = projectPoint(label.anchor, camera, VIEWPORT.width, VIEWPORT.height);
        expect(label.x).toBeCloseTo(expected.x, SCREEN_PRECISION_DIGITS);
        expect(label.y).toBeCloseTo(expected.y, SCREEN_PRECISION_DIGITS);
        expect(label.visible).toBe(true);
      }
      const knee = projected.find((label) => label.id === "kneeFlexion");
      const element = layer.querySelector<HTMLElement>(`[${SCENE_LABEL_ATTRIBUTE}="kneeFlexion"]`);
      const [x, y] = (element?.style.transform.match(/-?[\d.]+/g) ?? []).map(Number);
      expect(x).toBeCloseTo(knee?.x ?? Number.NaN, 2);
      expect(y).toBeCloseTo(knee?.y ?? Number.NaN, 2);
      return knee;
    });
    const [first, second] = screens;
    expect(first?.x).not.toBeCloseTo(second?.x ?? 0, 1);
    layer.remove();
  });

  it("[E-07.1][triste] una etiqueta cuyo punto queda detrás de la cámara no se muestra", () => {
    const cast = createCast(labeled("?ex=squatHigh&t=0.8&cam=lateral"));
    const camera = cameraAt(BEHIND_CAMERA_POSITION);
    camera.lookAt(0, 1, -10);
    camera.updateMatrixWorld();
    const projected = projectLabels(cast.labels(), camera, VIEWPORT.width, VIEWPORT.height);
    expect(projected.length).toBeGreaterThan(0);
    for (const label of projected) {
      expect(label.visible).toBe(false);
    }
    const layer = labelLayer();
    createDomLabelSink(layer, createTranslator({ language: "es" })).show(projected);
    for (const element of layer.querySelectorAll<HTMLElement>(`[${SCENE_LABEL_ATTRIBUTE}]`)) {
      expect(element.hidden).toBe(true);
    }
    layer.remove();
  });

  it("[E-07.2][feliz] los valores coinciden con las lecturas del motor y se escriben según el idioma", () => {
    for (const exercise of SQUATS) {
      for (const preset of PRESET_SAMPLES) {
        for (const progress of PROGRESS_SAMPLES) {
          const cast = createCast(labeled(`?ex=${exercise}&a=${preset}&t=${progress}`));
          const [member] = cast.members;
          if (!member) {
            throw new Error("missing actor");
          }
          const readouts = sagittalReadouts(member.poser.poseAt(progress), member.actor.model);
          const labels = cast.labels();
          const expected: [SceneLabelId, number][] = [
            ["kneeFlexion", readouts.kneeFlexionRad / RADIANS_PER_DEGREE],
            ["hipFlexion", readouts.hipFlexionRad / RADIANS_PER_DEGREE],
            ["torsoInclination", readouts.torsoInclinationRad / RADIANS_PER_DEGREE],
            ["hipMomentArm", readouts.momentArms.hip * CENTIMETERS_PER_METER],
            ["kneeMomentArm", readouts.momentArms.knee * CENTIMETERS_PER_METER],
          ];
          for (const [id, value] of expected) {
            expect(find(labels, id)?.value).toBeCloseTo(value, LABEL_VALUE_PRECISION_DIGITS);
          }
        }
      }
    }
    const pelvis = createCast(labeled("?ex=pelvicTilt&t=1"));
    const pelvisPose = pelvis.members[0]?.poser.poseAt(1);
    expect(find(pelvis.labels(), "pelvicTilt")?.value).toBeCloseTo(
      (pelvisPose?.angles.pelvicTiltRad ?? Number.NaN) / RADIANS_PER_DEGREE,
      LABEL_VALUE_PRECISION_DIGITS,
    );
    const scapula = createCast(labeled("?ex=scapulaRetraction&t=1"));
    const scapulaPose = scapula.members[0]?.poser.poseAt(1);
    expect(find(scapula.labels(), "scapulaDistance")?.value).toBeCloseTo(
      (scapulaPose?.scapula.medialDistance ?? Number.NaN) * CENTIMETERS_PER_METER,
      LABEL_VALUE_PRECISION_DIGITS,
    );
    const camera = cameraAt(ORBIT_CAMERA_POSITIONS[0]);
    const bottom = createCast(labeled("?ex=squatLow&a=average&t=1"));
    const texts = (["es", "en"] as const).map((language) => {
      const layer = labelLayer();
      createDomLabelSink(layer, createTranslator({ language })).show(
        projectLabels(bottom.labels(), camera, VIEWPORT.width, VIEWPORT.height),
      );
      const arm = layer.querySelector(`[${SCENE_LABEL_ATTRIBUTE}="hipMomentArm"]`);
      const value = Number(arm?.getAttribute(SCENE_LABEL_VALUE_ATTRIBUTE));
      const text = arm?.textContent;
      layer.remove();
      return { value, text };
    });
    const [spanish, english] = texts;
    expect(spanish?.text).toBe(`${spanish?.value.toFixed(1).replace(".", ",")} cm`);
    expect(english?.text).toBe(`${english?.value.toFixed(1)} cm`);
  });

  it("[E-07.2][triste] cada actor muestra sus propias lecturas del instante actual, y sin etiquetas no hay valores", () => {
    const cast = createCast(labeled("?ex=squatHigh&a=shortFemur&b=longFemur&t=1"));
    const [a, b] = cast.members;
    if (!a || !b) {
      throw new Error("missing actor");
    }
    const atBottom = cast.labels();
    expect(find(atBottom, "hipMomentArm", 0)?.value).not.toBeCloseTo(
      find(atBottom, "hipMomentArm", 1)?.value ?? 0,
      1,
    );
    expect(find(atBottom, "hipMomentArm", 1)?.value).toBeCloseTo(
      sagittalReadouts(b.poser.poseAt(1), b.actor.model).momentArms.hip * CENTIMETERS_PER_METER,
      LABEL_VALUE_PRECISION_DIGITS,
    );
    cast.showProgress(0.3);
    const midway = sagittalReadouts(a.poser.poseAt(0.3), a.actor.model);
    expect(find(cast.labels(), "kneeFlexion")?.value).toBeCloseTo(
      midway.kneeFlexionRad / RADIANS_PER_DEGREE,
      LABEL_VALUE_PRECISION_DIGITS,
    );
    expect(find(cast.labels(), "kneeFlexion")?.value).not.toBeCloseTo(
      find(atBottom, "kneeFlexion")?.value ?? 0,
      1,
    );
    cast.setAids({ ...LABELED_AIDS, momentArms: false });
    expect(find(cast.labels(), "hipMomentArm")).toBeUndefined();
    expect(find(cast.labels(), "kneeFlexion")).toBeDefined();
    cast.setAids(DEFAULT_VISUAL_AIDS);
    expect(cast.labels()).toEqual([]);
    expect(createCast(parseSceneConfig("?aids=centerOfMass")).labels()).toEqual([]);
  });

  it("[E-07.3][feliz] con compensación aparece el rótulo con su valor junto a la pelvis", () => {
    const cast = createCast(labeled(COMPENSATING_SEARCH));
    const pose = cast.members[0]?.poser.poseAt(1);
    if (!pose) {
      throw new Error("missing actor");
    }
    expect(pose.compensationRad).toBeGreaterThan(0);
    const label = find(cast.labels(), "compensation");
    expect(label?.value).toBeCloseTo(
      pose.compensationRad / RADIANS_PER_DEGREE,
      LABEL_VALUE_PRECISION_DIGITS,
    );
    const offset = cast.members[0]?.overlays.object.position.x ?? 0;
    expect(label?.anchor.x).toBeCloseTo(
      pose.joints.hip.x + offset - COMPENSATION_LABEL_BACK_OFFSET_M,
      LABEL_VALUE_PRECISION_DIGITS,
    );
    expect(label?.anchor.y).toBeCloseTo(
      pose.joints.hip.y - COMPENSATION_LABEL_DROP_M,
      LABEL_VALUE_PRECISION_DIGITS,
    );
    const layer = labelLayer();
    createDomLabelSink(layer, createTranslator({ language: "es" })).show(
      projectLabels(
        cast.labels(),
        cameraAt(ORBIT_CAMERA_POSITIONS[0]),
        VIEWPORT.width,
        VIEWPORT.height,
      ),
    );
    const element = layer.querySelector(`[${SCENE_LABEL_ATTRIBUTE}="compensation"]`);
    expect(element?.classList.contains("scene-label--compensation")).toBe(true);
    expect(element?.textContent).toContain("Retroversión");
    layer.remove();
  });

  it("[E-07.3][triste] sin compensación no hay rótulo, y desaparece al volver arriba", () => {
    for (const search of [
      UPRIGHT_FRONT_SQUAT_SEARCH,
      "?ex=squatHigh&a=longFemur&t=0",
      "?ex=pelvicTilt&t=1",
      "?ex=scapulaElevation&t=1",
    ]) {
      const cast = createCast(labeled(search));
      expect(cast.members[0]?.poser.poseAt(parseSceneConfig(search).progress).compensationRad).toBe(
        0,
      );
      expect(find(cast.labels(), "compensation")).toBeUndefined();
    }
    const cast = createCast(labeled(COMPENSATING_SEARCH));
    const camera = cameraAt(ORBIT_CAMERA_POSITIONS[0]);
    const layer = labelLayer();
    const sink = createDomLabelSink(layer, createTranslator({ language: "es" }));
    sink.show(projectLabels(cast.labels(), camera, VIEWPORT.width, VIEWPORT.height));
    expect(layer.querySelector(`[${SCENE_LABEL_ATTRIBUTE}="compensation"]`)).not.toBeNull();
    cast.showProgress(0);
    sink.show(projectLabels(cast.labels(), camera, VIEWPORT.width, VIEWPORT.height));
    expect(layer.querySelector(`[${SCENE_LABEL_ATTRIBUTE}="compensation"]`)).toBeNull();
    layer.remove();
  });

  it("[E-07.4][feliz] el botón Etiquetas prende y apaga las etiquetas", () => {
    const { requested, button } = renderWithToggle(DEFAULT_VISUAL_AIDS);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(requested).toEqual([LABELED_AIDS, DEFAULT_VISUAL_AIDS]);
    const cast = createCast(parseSceneConfig("?ex=squatHigh&t=1"));
    cast.setAids(requested[0] ?? DEFAULT_VISUAL_AIDS);
    expect(cast.labels().length).toBeGreaterThan(0);
    cast.setAids(requested[1] ?? LABELED_AIDS);
    expect(cast.labels()).toEqual([]);
  });

  it("[E-07.4][triste] sin pedirlas no hay etiquetas, y el botón no cambia las otras ayudas", () => {
    expect(parseSceneConfig("").aids.labels).toBe(false);
    expect(createCast(parseSceneConfig("?ex=squatHigh&a=longFemur&t=1")).labels()).toEqual([]);
    const others: VisualAids = { ...DEFAULT_VISUAL_AIDS, midfoot: false, opaquePlates: true };
    const { requested, button } = renderWithToggle(others);
    fireEvent.click(button);
    expect(requested).toEqual([{ ...others, labels: true }]);
  });
});
