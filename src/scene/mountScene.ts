import { PCFSoftShadowMap, WebGLRenderer } from "three";
import { CAMERA_VIEW_POSITIONS } from "../constants/cameraViews";
import { MAX_PIXEL_RATIO, READY_ATTRIBUTE } from "../constants/scene";
import type { SceneConfig } from "../url/sceneConfig";
import { createCast } from "./actors/createCast";
import { progressAtTime } from "./animation/cycleProgress";
import { createCamera } from "./camera/createCamera";
import { createCameraControls } from "./camera/createCameraControls";
import { resizeViewport } from "./camera/resizeViewport";
import { createStage } from "./stage/createStage";

export type MountedScene = {
  dispose(): void;
};

export type Clock = () => number;

export function mountScene(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  config: SceneConfig,
  clock: Clock = () => performance.now(),
): MountedScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = createStage();
  const cast = createCast(config);
  cast.showProgress(config.progress);
  for (const { actor } of cast.members) {
    scene.add(actor.rig.group);
  }
  const camera = createCamera(1, CAMERA_VIEW_POSITIONS[config.view]);
  const controls = createCameraControls(camera, canvas);
  const resize = () =>
    resizeViewport(
      renderer,
      camera,
      container.clientWidth,
      container.clientHeight,
      cast.framedAspect,
    );
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const start = clock();
  let frame = 0;
  const render = () => {
    if (config.animate) {
      cast.showProgress(progressAtTime(config.progress, clock() - start));
    }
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
