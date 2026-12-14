import { CylinderGeometry, Group, Mesh, MeshStandardMaterial } from "three";
import type { Vec2 } from "../../biomechanics/kinematics/vector";
import {
  BAR_COLOR,
  BAR_LENGTH_M,
  BAR_METALNESS,
  BAR_RADIUS_M,
  BAR_ROUGHNESS,
  COLLAR_OFFSET_M,
  COLLAR_SIZE_M,
  CYLINDER_SEGMENTS,
  PLATE_BASE_RADIUS_M,
  PLATE_BASE_THICKNESS_M,
  PLATE_COLOR,
  PLATE_LOAD_RANGE,
  PLATE_OFFSET_M,
  PLATE_ROUGHNESS,
  PLATE_THICKNESS_PER_LOAD_M,
  TRANSLUCENT_PLATE_OPACITY,
} from "../../constants/visualAids";

const SIDES = [1, -1] as const;

export type Barbell = {
  readonly object: Group;
  readonly plateMaterial: MeshStandardMaterial;
  update(bar: Vec2 | null, opaquePlates: boolean): void;
};

function sideways(mesh: Mesh): Mesh {
  mesh.rotation.x = Math.PI / 2;
  mesh.castShadow = true;
  return mesh;
}

export function createBarbell(loadFraction: number): Barbell {
  const object = new Group();
  object.name = "barbell";
  const cylinder = new CylinderGeometry(1, 1, 1, CYLINDER_SEGMENTS);
  const barMaterial = new MeshStandardMaterial({
    color: BAR_COLOR,
    metalness: BAR_METALNESS,
    roughness: BAR_ROUGHNESS,
  });
  const plateMaterial = new MeshStandardMaterial({
    color: PLATE_COLOR,
    roughness: PLATE_ROUGHNESS,
  });
  const shaft = sideways(new Mesh(cylinder, barMaterial));
  shaft.name = "barShaft";
  shaft.scale.set(BAR_RADIUS_M, BAR_LENGTH_M, BAR_RADIUS_M);
  object.add(shaft);
  const load = Math.min(PLATE_LOAD_RANGE.max, Math.max(PLATE_LOAD_RANGE.min, loadFraction));
  const plateRadius = PLATE_BASE_RADIUS_M * Math.sqrt(load);
  for (const side of SIDES) {
    const plate = sideways(new Mesh(cylinder, plateMaterial));
    plate.name = "plate";
    plate.position.z = PLATE_OFFSET_M * side;
    plate.scale.set(
      plateRadius,
      PLATE_BASE_THICKNESS_M + PLATE_THICKNESS_PER_LOAD_M * loadFraction,
      plateRadius,
    );
    const collar = sideways(new Mesh(cylinder, barMaterial));
    collar.name = "collar";
    collar.position.z = COLLAR_OFFSET_M * side;
    collar.scale.setScalar(COLLAR_SIZE_M);
    object.add(plate, collar);
  }
  return {
    object,
    plateMaterial,
    update(bar, opaquePlates) {
      object.visible = bar !== null && loadFraction > 0;
      if (bar) {
        object.position.set(bar.x, bar.y, 0);
      }
      plateMaterial.transparent = !opaquePlates;
      plateMaterial.opacity = opaquePlates ? 1 : TRANSLUCENT_PLATE_OPACITY;
      plateMaterial.depthWrite = opaquePlates;
    },
  };
}
