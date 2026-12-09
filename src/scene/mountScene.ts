import { PCFSoftShadowMap, WebGLRenderer } from "three";
import { buildModel } from "../biomechanics/model/buildModel";
import { STANDING_ANGLES, STANDING_GRIP } from "../constants/actor";
import { DEFAULT_MODEL_A_PRESET, PRESETS } from "../constants/presets";
import { MAX_PIXEL_RATIO, READY_ATTRIBUTE } from "../constants/scene";
import { createActor } from "./actors/createActor";
import { createCamera } from "./camera/createCamera";
import { createCameraControls } from "./camera/createCameraControls";
import { resizeViewport } from "./camera/resizeViewport";
import { createStage } from "./stage/createStage";

export type MountedScene = {
  dispose(): void;
};

export function mountScene(container: HTMLElement, canvas: HTMLCanvasElement): MountedScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = createStage();
  const actor = createActor(buildModel(PRESETS[DEFAULT_MODEL_A_PRESET]));
  actor.pose(STANDING_ANGLES, STANDING_GRIP, null);
  scene.add(actor.rig.group);
  const camera = createCamera(1);
  const controls = createCameraControls(camera, canvas);
  const resize = () =>
    resizeViewport(renderer, camera, container.clientWidth, container.clientHeight);
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  let frame = 0;
  const render = () => {
    controls.update();
    renderer.render(scene, camera);
    canvas.setAttribute(READY_ATTRIBUTE, "true");
    frame = requestAnimationFrame(render);
  };
  render();
  return {
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
