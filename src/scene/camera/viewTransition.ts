import { type PerspectiveCamera, Vector3 } from "three";
import {
  CAMERA_TRANSITION_MS,
  CAMERA_VIEW_POSITIONS,
  type CameraViewId,
} from "../../constants/cameraViews";
import { CAMERA_TARGET } from "../../constants/scene";

export type OrbitTarget = { target: Vector3; update(): unknown };

export type ViewTransition = {
  readonly view: CameraViewId;
  readonly moving: boolean;
  start(view: CameraViewId, now: number, instant: boolean): void;
  step(now: number): void;
  cancel(): void;
};

function easeInOut(fraction: number): number {
  return fraction < 0.5 ? 2 * fraction * fraction : 1 - (-2 * fraction + 2) ** 2 / 2;
}

export function createViewTransition(
  camera: PerspectiveCamera,
  controls: OrbitTarget,
  initialView: CameraViewId,
): ViewTransition {
  const fromPosition = new Vector3();
  const fromTarget = new Vector3();
  const toPosition = new Vector3();
  const toTarget = new Vector3(CAMERA_TARGET.x, CAMERA_TARGET.y, CAMERA_TARGET.z);
  let view = initialView;
  let startedAt = 0;
  let moving = false;
  const place = (fraction: number) => {
    const eased = easeInOut(fraction);
    camera.position.lerpVectors(fromPosition, toPosition, eased);
    controls.target.lerpVectors(fromTarget, toTarget, eased);
    controls.update();
  };
  return {
    get view() {
      return view;
    },
    get moving() {
      return moving;
    },
    start(next, now, instant) {
      view = next;
      const position = CAMERA_VIEW_POSITIONS[next];
      fromPosition.copy(camera.position);
      fromTarget.copy(controls.target);
      toPosition.set(position.x, position.y, position.z);
      startedAt = now;
      moving = !instant;
      if (instant) {
        place(1);
      }
    },
    cancel() {
      moving = false;
    },
    step(now) {
      if (!moving) {
        return;
      }
      const fraction = Math.min(1, Math.max(0, (now - startedAt) / CAMERA_TRANSITION_MS));
      place(fraction);
      moving = fraction < 1;
    },
  };
}
