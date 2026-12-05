import type { PerspectiveCamera } from "three";

export type SizedRenderer = {
  setSize(width: number, height: number, updateStyle?: boolean): void;
};

export function resizeViewport(
  renderer: SizedRenderer,
  camera: PerspectiveCamera,
  width: number,
  height: number,
): boolean {
  if (!(width > 0 && height > 0)) {
    return false;
  }
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  return true;
}
