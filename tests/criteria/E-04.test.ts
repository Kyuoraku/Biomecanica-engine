import { Box3, MeshStandardMaterial, type Object3D, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { OVERLAID_ACTOR_OPACITY } from "../../src/constants/actorLayout";
import { CAMERA_VIEW_POSITIONS, type CameraViewId } from "../../src/constants/cameraViews";
import { CAMERA_TARGET } from "../../src/constants/scene";
import { type Cast, createCast } from "../../src/scene/actors/createCast";
import { parseSceneConfig } from "../../src/url/sceneConfig";
import {
  POSITION_PRECISION_DIGITS,
  PRESET_PAIRS,
  PROGRESS_SAMPLES,
  SQUAT_EXERCISES_FOR_LAYOUT,
} from "../constants/actorLayout";

function cast(search: string, progress: number): Cast {
  const result = createCast(parseSceneConfig(search));
  result.showProgress(progress);
  return result;
}

function boxes(result: Cast): Box3[] {
  return result.members.map(({ actor }) => {
    actor.rig.group.updateMatrixWorld(true);
    return new Box3().setFromObject(actor.rig.group);
  });
}

function scenarios(view: CameraViewId, extra = "") {
  return SQUAT_EXERCISES_FOR_LAYOUT.flatMap((exercise) =>
    PRESET_PAIRS.flatMap(([a, b]) =>
      PROGRESS_SAMPLES.map((progress) =>
        cast(`?ex=${exercise}&a=${a}&b=${b}&cam=${view}${extra}`, progress),
      ),
    ),
  );
}

function screenX(view: CameraViewId, object: Object3D): number {
  const camera = new PerspectiveCamera();
  const position = CAMERA_VIEW_POSITIONS[view];
  camera.position.set(position.x, position.y, position.z);
  camera.lookAt(CAMERA_TARGET.x, CAMERA_TARGET.y, CAMERA_TARGET.z);
  camera.updateMatrixWorld(true);
  return new Box3().setFromObject(object).getCenter(new Vector3()).project(camera).x;
}

function materialsOf(object: Object3D): MeshStandardMaterial[] {
  const found = new Set<MeshStandardMaterial>();
  object.traverse((child) => {
    const material = (child as { material?: unknown }).material;
    if (material instanceof MeshStandardMaterial) {
      found.add(material);
    }
  });
  return [...found];
}

describe("E-04 Uno o dos actores y disposición", () => {
  it("[E-04.1][feliz] en vista lateral los modelos quedan uno al lado del otro sin superponerse", () => {
    for (const result of scenarios("lateral")) {
      const [a, b] = boxes(result);
      if (!a || !b) {
        throw new Error("missing actor");
      }
      expect(a.max.x).toBeLessThan(b.min.x);
      const [first, second] = result.members;
      if (!first || !second) {
        throw new Error("missing actor");
      }
      expect(screenX("lateral", first.actor.rig.group)).toBeLessThan(
        screenX("lateral", second.actor.rig.group),
      );
    }
  });

  it("[E-04.1][triste] con un solo actor no hay segundo modelo ni corrimiento: el mediopié queda en el centro", () => {
    const result = cast("?cam=lateral", 1);
    expect(result.members).toHaveLength(1);
    const [only] = result.members;
    if (!only) {
      throw new Error("missing actor");
    }
    expect(only.actor.rig.group.position.x).toBeCloseTo(
      -only.actor.model.foot.midfoot,
      POSITION_PRECISION_DIGITS,
    );
    expect(only.actor.rig.group.position.z).toBe(0);
    expect(cast("?cam=lateral&b=giant", 1).members).toHaveLength(1);
  });

  it("[E-04.2][feliz] en frontal y posterior quedan lado a lado en el ancho", () => {
    for (const view of ["frontal", "posterior"] as const) {
      for (const result of scenarios(view)) {
        const [a, b] = boxes(result);
        if (!a || !b) {
          throw new Error("missing actor");
        }
        expect(Math.max(a.min.z, b.min.z)).toBeGreaterThan(Math.min(a.max.z, b.max.z));
        const [first, second] = result.members;
        if (!first || !second) {
          throw new Error("missing actor");
        }
        expect(screenX(view, first.actor.rig.group)).toBeLessThan(
          screenX(view, second.actor.rig.group),
        );
      }
    }
  });

  it("[E-04.2][triste] en lateral no se separan en el ancho y en frontal no se separan en profundidad", () => {
    const lateral = cast("?cam=lateral&b=longFemur", 1);
    for (const { actor } of lateral.members) {
      expect(actor.rig.group.position.z).toBe(0);
    }
    const frontal = cast("?cam=frontal&b=longFemur", 1);
    for (const { actor } of frontal.members) {
      expect(actor.rig.group.position.x).toBeCloseTo(
        -actor.model.foot.midfoot,
        POSITION_PRECISION_DIGITS,
      );
    }
  });

  it("[E-04.3][feliz] con lado a lado desactivado se superponen y B se ve translúcido", () => {
    for (const result of scenarios("lateral", "&side=0")) {
      const [a, b] = boxes(result);
      if (!a || !b) {
        throw new Error("missing actor");
      }
      expect(a.intersectsBox(b)).toBe(true);
      const [first, second] = result.members;
      if (!first || !second) {
        throw new Error("missing actor");
      }
      for (const { actor } of result.members) {
        expect(actor.rig.group.position.x + actor.model.foot.midfoot).toBeCloseTo(
          0,
          POSITION_PRECISION_DIGITS,
        );
      }
      for (const material of materialsOf(second.actor.rig.group)) {
        expect(material.transparent).toBe(true);
        expect(material.opacity).toBe(OVERLAID_ACTOR_OPACITY);
      }
      for (const material of materialsOf(first.actor.rig.group)) {
        expect(material.opacity).toBe(1);
      }
    }
  });

  it("[E-04.3][triste] lado a lado, o con un solo actor, ningún modelo es translúcido", () => {
    for (const search of ["?cam=lateral&b=longFemur", "?cam=lateral&side=0"]) {
      for (const { actor } of cast(search, 1).members) {
        for (const material of materialsOf(actor.rig.group)) {
          expect(material.transparent).toBe(false);
          expect(material.opacity).toBe(1);
        }
      }
    }
  });
});
