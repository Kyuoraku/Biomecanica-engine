import { type Object3D, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { bodyCenterOfMass } from "../../src/biomechanics/mass/centerOfMass";
import { CAMERA_VIEW_POSITIONS } from "../../src/constants/cameraViews";
import { CAMERA_TARGET } from "../../src/constants/scene";
import {
  DEFAULT_VISUAL_AIDS,
  TRANSLUCENT_PLATE_OPACITY,
  VISUAL_AID_IDS,
  type VisualAidId,
  type VisualAids,
} from "../../src/constants/visualAids";
import { type CastMember, createCast } from "../../src/scene/actors/createCast";
import type { ActorOverlays } from "../../src/scene/overlays/createActorOverlays";
import { parseSceneConfig } from "../../src/url/sceneConfig";
import {
  ALL_AIDS,
  POSITION_PRECISION_DIGITS,
  PRESET_SAMPLES,
  PROGRESS_SAMPLES,
  SQUATS,
} from "../constants/visualAids";

function aidObjects(
  overlays: ActorOverlays,
): Record<Exclude<VisualAidId, "opaquePlates" | "labels">, Object3D[]> {
  return {
    midfoot: [overlays.midfoot],
    centerOfMass: [overlays.centerOfMass],
    momentArms: [overlays.hipMomentArm, overlays.kneeMomentArm],
    trajectory: [overlays.trajectory],
  };
}

function only(id: VisualAidId): VisualAids {
  return Object.fromEntries(VISUAL_AID_IDS.map((aid) => [aid, aid === id])) as VisualAids;
}

function first(search: string, progress = 1): CastMember {
  const cast = createCast(parseSceneConfig(search));
  cast.showProgress(progress);
  const [member] = cast.members;
  if (!member) {
    throw new Error("missing actor");
  }
  return member;
}

function worldPosition(object: Object3D): Vector3 {
  object.updateWorldMatrix(true, false);
  return new Vector3().setFromMatrixPosition(object.matrixWorld);
}

describe("E-06 Ayudas visuales", () => {
  it("[E-06.1][feliz] cada ayuda se puede activar y desactivar", () => {
    const cast = createCast(parseSceneConfig("?ex=squatHigh&b=longFemur"));
    cast.showProgress(1);
    for (const { overlays } of cast.members) {
      const objects = aidObjects(overlays);
      for (const [id, items] of Object.entries(objects)) {
        cast.setAids(only(id as VisualAidId));
        for (const [otherId, others] of Object.entries(objects)) {
          for (const item of others) {
            expect(item.visible, `${id} → ${otherId}`).toBe(otherId === id);
          }
        }
        cast.setAids({ ...DEFAULT_VISUAL_AIDS, [id]: false });
        for (const item of items) {
          expect(item.visible).toBe(false);
        }
        cast.setAids(DEFAULT_VISUAL_AIDS);
        for (const item of items) {
          expect(item.visible).toBe(true);
        }
      }
      cast.setAids(only("opaquePlates"));
      expect(overlays.barbell.plateMaterial.opacity).toBe(1);
      cast.setAids(DEFAULT_VISUAL_AIDS);
      expect(overlays.barbell.plateMaterial.opacity).toBe(TRANSLUCENT_PLATE_OPACITY);
    }
    expect(parseSceneConfig(`?aids=${ALL_AIDS}`).aids).toEqual(
      Object.fromEntries(VISUAL_AID_IDS.map((id) => [id, true])),
    );
    expect(parseSceneConfig("?aids=centerOfMass").aids).toEqual(only("centerOfMass"));
  });

  it("[E-06.1][triste] una ayuda que no aplica al ejercicio no aparece aunque esté activada, y una desconocida se ignora", () => {
    const pelvis = first(`?ex=pelvicTilt&aids=${ALL_AIDS}`);
    expect(pelvis.overlays.hipMomentArm.visible).toBe(false);
    expect(pelvis.overlays.trajectory.visible).toBe(false);
    expect(pelvis.overlays.barbell.object.visible).toBe(false);
    expect(pelvis.overlays.centerOfMass.visible).toBe(true);
    const scapula = first(`?ex=scapulaElevation&aids=${ALL_AIDS}`);
    expect(scapula.overlays.midfoot.visible).toBe(false);
    expect(scapula.overlays.centerOfMass.visible).toBe(false);
    expect(parseSceneConfig("?aids=lasers,centerOfMass").aids).toEqual(only("centerOfMass"));
    const none = first("?ex=squatHigh&aids=");
    for (const items of Object.values(aidObjects(none.overlays))) {
      for (const item of items) {
        expect(item.visible).toBe(false);
      }
    }
  });

  it("[E-06.2][feliz] el centro de masa dibujado coincide con el del motor", () => {
    for (const exercise of SQUATS) {
      for (const preset of PRESET_SAMPLES) {
        const cast = createCast(parseSceneConfig(`?ex=${exercise}&a=${preset}&b=average`));
        for (const progress of PROGRESS_SAMPLES) {
          cast.showProgress(progress);
          for (const { actor, poser, overlays } of cast.members) {
            const pose = poser.poseAt(progress);
            const drawn = worldPosition(overlays.centerOfMass);
            const offset = actor.rig.group.position;
            expect(drawn.x - offset.x).toBeCloseTo(pose.centerOfMass.x, POSITION_PRECISION_DIGITS);
            expect(drawn.y - offset.y).toBeCloseTo(pose.centerOfMass.y, POSITION_PRECISION_DIGITS);
            expect(drawn.z - offset.z).toBeCloseTo(0, POSITION_PRECISION_DIGITS);
          }
        }
      }
    }
  });

  it("[E-06.2][triste] con barra se dibuja el centro de masa del sistema, no el del cuerpo solo", () => {
    const { actor, poser, overlays } = first("?ex=squatFront", 1);
    const pose = poser.poseAt(1);
    const body = bodyCenterOfMass(actor.model, pose.joints, {
      elbow: pose.arms.elbow,
      hand: pose.arms.wrist,
    });
    const marker = overlays.centerOfMass.position;
    expect(Math.abs(marker.x - body.x) + Math.abs(marker.y - body.y)).toBeGreaterThan(0.001);
    expect(marker.x).toBeCloseTo(pose.centerOfMass.x, POSITION_PRECISION_DIGITS);
  });

  it("[E-06.3][feliz] con discos translúcidos se ve el cuerpo detrás de la barra en vista lateral", () => {
    const { actor, overlays } = first("?ex=squatLow&cam=lateral", 1);
    const material = overlays.barbell.plateMaterial;
    expect(material.transparent).toBe(true);
    expect(material.opacity).toBe(TRANSLUCENT_PLATE_OPACITY);
    expect(material.depthWrite).toBe(false);
    const camera = new PerspectiveCamera();
    const view = CAMERA_VIEW_POSITIONS.lateral;
    camera.position.set(view.x, view.y, view.z);
    camera.lookAt(CAMERA_TARGET.x, CAMERA_TARGET.y, CAMERA_TARGET.z);
    camera.updateMatrixWorld(true);
    const plate = overlays.barbell.object.children.find(
      (child) => child.name === "plate" && worldPosition(child).z > 0,
    );
    if (!plate) {
      throw new Error("missing plate");
    }
    const shoulderBlade = actor.rig.group.getObjectByName("scapularSpine");
    if (!shoulderBlade) {
      throw new Error("missing scapular spine");
    }
    const plateCenter = worldPosition(plate);
    const behind = worldPosition(shoulderBlade);
    expect(plateCenter.distanceTo(camera.position)).toBeLessThan(
      behind.distanceTo(camera.position),
    );
    const projectedPlate = plateCenter.clone().project(camera);
    const projectedRim = plateCenter
      .clone()
      .add(new Vector3(0, plate.scale.x, 0))
      .project(camera);
    const projectedBody = behind.clone().project(camera);
    expect(
      Math.hypot(projectedBody.x - projectedPlate.x, projectedBody.y - projectedPlate.y),
    ).toBeLessThan(Math.abs(projectedRim.y - projectedPlate.y));
  });

  it("[E-06.3][triste] con discos opacos el cuerpo queda tapado, y sin carga no hay barra", () => {
    const opaque = first(`?ex=squatLow&aids=${ALL_AIDS}`, 1);
    const material = opaque.overlays.barbell.plateMaterial;
    expect(material.transparent).toBe(false);
    expect(material.opacity).toBe(1);
    expect(material.depthWrite).toBe(true);
    expect(first("?ex=scapulaRetraction").overlays.barbell.object.visible).toBe(false);
  });
});
