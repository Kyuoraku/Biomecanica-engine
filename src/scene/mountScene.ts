import { PCFSoftShadowMap, WebGLRenderer } from "three";
import { CAMERA_VIEW_POSITIONS, type CameraViewId, VIEW_ATTRIBUTE } from "../constants/cameraViews";
import { MAX_PIXEL_RATIO, READY_ATTRIBUTE } from "../constants/scene";
import type { VisualAids } from "../constants/visualAids";
import type { ExerciseParams } from "../exercise/exerciseParams";
import type { SceneConfig } from "../url/sceneConfig";
import { createCast } from "./actors/createCast";
import { progressAtTime } from "./animation/cycleProgress";
import { createCamera } from "./camera/createCamera";
import { createCameraControls } from "./camera/createCameraControls";
import { resizeViewport } from "./camera/resizeViewport";
import { createViewTransition } from "./camera/viewTransition";
import { disposeObject } from "./disposeObject";
import { type LabelSink, NO_LABEL_SINK } from "./hud/labelSink";
import { projectLabels } from "./hud/projectLabels";
import { createStage } from "./stage/createStage";

export type MountedScene = {
  readonly initialView: CameraViewId;
  readonly initialAids: VisualAids;
  readonly initialExercise: ExerciseParams;
  setView(view: CameraViewId): void;
  setAids(aids: VisualAids): void;
  setExercise(params: ExerciseParams): void;
  dispose(): void;
};

export type Clock = () => number;

export function mountScene(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  config: SceneConfig,
  labels: LabelSink = NO_LABEL_SINK,
  clock: Clock = () => performance.now(),
): MountedScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = createStage();
  let current = config;
  let progress = config.progress;
  const castFor = (next: SceneConfig) => {
    const created = createCast(next);
    created.showProgress(progress);
    for (const { actor, overlays } of created.members) {
      scene.add(actor.rig.group, overlays.object);
    }
    return created;
  };
  let cast = castFor(config);
  const camera = createCamera(1, CAMERA_VIEW_POSITIONS[config.view]);
  const controls = createCameraControls(camera, canvas);
  const transition = createViewTransition(camera, controls, config.view);
  controls.addEventListener("start", transition.cancel);
  let view = config.view;
  const resize = () =>
    resizeViewport(
      renderer,
      camera,
      container.clientWidth,
      container.clientHeight,
      cast.framedAspect(view),
    );
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  const start = clock();
  let frame = 0;
  const render = () => {
    if (config.animate) {
      progress = progressAtTime(config.progress, clock() - start);
      cast.showProgress(progress);
    }
    transition.step(clock());
    controls.update();
    renderer.render(scene, camera);
    labels.show(
      projectLabels(cast.labels(), camera, container.clientWidth, container.clientHeight),
    );
    canvas.setAttribute(READY_ATTRIBUTE, "true");
    if (!transition.moving) {
      canvas.setAttribute(VIEW_ATTRIBUTE, transition.view);
    }
    frame = requestAnimationFrame(render);
  };
  render();
  return {
    initialView: config.view,
    initialAids: config.aids,
    initialExercise: { exercise: config.exercise, range: config.range, load: config.load },
    setAids(aids) {
      current = { ...current, aids };
      cast.setAids(aids);
    },
    setExercise(params) {
      current = { ...current, ...params };
      for (const { actor, overlays } of cast.members) {
        disposeObject(actor.rig.group);
        disposeObject(overlays.object);
      }
      cast = castFor(current);
      cast.arrange(view);
      resize();
    },
    setView(next) {
      view = next;
      canvas.removeAttribute(VIEW_ATTRIBUTE);
      cast.arrange(view);
      resize();
      transition.start(view, clock(), !config.animate);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.removeEventListener("start", transition.cancel);
      controls.dispose();
      renderer.dispose();
    },
  };
}
