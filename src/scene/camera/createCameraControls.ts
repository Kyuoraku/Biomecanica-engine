import { MOUSE, type PerspectiveCamera, TOUCH } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  CAMERA_DAMPING,
  CAMERA_MAX_DISTANCE_M,
  CAMERA_MAX_POLAR_RAD,
  CAMERA_MIN_DISTANCE_M,
  CAMERA_TARGET,
} from "../../constants/scene";

export function createCameraControls(
  camera: PerspectiveCamera,
  element: HTMLElement,
): OrbitControls {
  const controls = new OrbitControls(camera, element);
  controls.target.set(CAMERA_TARGET.x, CAMERA_TARGET.y, CAMERA_TARGET.z);
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.enableDamping = true;
  controls.dampingFactor = CAMERA_DAMPING;
  controls.minDistance = CAMERA_MIN_DISTANCE_M;
  controls.maxDistance = CAMERA_MAX_DISTANCE_M;
  controls.maxPolarAngle = CAMERA_MAX_POLAR_RAD;
  controls.mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN };
  controls.touches = { ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN };
  controls.update();
  return controls;
}
