import { PCFSoftShadowMap, WebGLRenderer } from "three";
import { buildModel } from "../biomechanics/model/buildModel";
import { ACTOR_COLORS } from "../constants/actorColors";
import { PRESETS } from "../constants/presets";
import { MAX_PIXEL_RATIO, READY_ATTRIBUTE } from "../constants/scene";
import type { SceneConfig } from "../url/sceneConfig";
import { createActor } from "./actors/createActor";
import { createExercisePoser } from "./actors/exercisePose";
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
  const model = buildModel(PRESETS[config.modelA]);
  const actor = createActor(model, ACTOR_COLORS.a);
  const poser = createExercisePoser(model, config.exercise);
  const showProgress = (progress: number) => {
    const pose = poser.poseAt(progress);
    actor.pose(pose, poser.grip);
  };
  showProgress(config.progress);
  scene.add(actor.rig.group);
  const camera = createCamera(1);
  const controls = createCameraControls(camera, canvas);
  const resize = () =>
    resizeViewport(renderer, camera, container.clientWidth, container.clientHeight);
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const start = clock();
  let frame = 0;
  const render = () => {
    if (config.animate) {
      showProgress(progressAtTime(config.progress, clock() - start));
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
