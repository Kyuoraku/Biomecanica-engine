import {
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
} from "three";
import {
  BACKGROUND_COLOR,
  FLOOR_COLOR,
  FLOOR_SIZE_M,
  HEMISPHERE_GROUND_COLOR,
  HEMISPHERE_INTENSITY,
  HEMISPHERE_SKY_COLOR,
  KEY_LIGHT_COLOR,
  KEY_LIGHT_INTENSITY,
  KEY_LIGHT_POSITION,
  SHADOW_CAMERA_HALF_SIZE_M,
  SHADOW_MAP_SIZE,
} from "../../constants/scene";
import { createGrid } from "./createGrid";

export function createStage(): Scene {
  const scene = new Scene();
  scene.background = new Color(BACKGROUND_COLOR);
  scene.add(
    new HemisphereLight(HEMISPHERE_SKY_COLOR, HEMISPHERE_GROUND_COLOR, HEMISPHERE_INTENSITY),
  );
  const keyLight = new DirectionalLight(KEY_LIGHT_COLOR, KEY_LIGHT_INTENSITY);
  keyLight.position.set(KEY_LIGHT_POSITION.x, KEY_LIGHT_POSITION.y, KEY_LIGHT_POSITION.z);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
  keyLight.shadow.camera.left = -SHADOW_CAMERA_HALF_SIZE_M;
  keyLight.shadow.camera.right = SHADOW_CAMERA_HALF_SIZE_M;
  keyLight.shadow.camera.top = SHADOW_CAMERA_HALF_SIZE_M;
  keyLight.shadow.camera.bottom = -SHADOW_CAMERA_HALF_SIZE_M;
  scene.add(keyLight);
  const floor = new Mesh(
    new PlaneGeometry(FLOOR_SIZE_M, FLOOR_SIZE_M),
    new MeshStandardMaterial({ color: FLOOR_COLOR }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  scene.add(createGrid());
  return scene;
}
