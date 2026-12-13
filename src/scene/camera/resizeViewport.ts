import type { PerspectiveCamera } from "three";

export type SizedRenderer = {
  setSize(width: number, height: number, updateStyle?: boolean): void;
};

export function resizeViewport(
  renderer: SizedRenderer,
  camera: PerspectiveCamera,
  width: number,
  height: number,
  minFramedAspect = 0,
): boolean {
  if (!(width > 0 && height > 0)) {
    return false;
  }
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.zoom = minFramedAspect > 0 ? Math.min(1, camera.aspect / minFramedAspect) : 1;
  camera.updateProjectionMatrix();
  return true;
}
