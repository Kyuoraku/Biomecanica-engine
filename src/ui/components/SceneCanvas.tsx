import { useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { CameraViewId } from "../../constants/cameraViews";
import { EXERCISES } from "../../constants/exercises";
import type { VisualAids } from "../../constants/visualAids";
import type { ExerciseParams } from "../../exercise/exerciseParams";
import type { MountedScene } from "../../scene/mountScene";
import { createDomLabelSink } from "../hud/createDomLabelSink";
import { SceneMounterContext } from "../sceneMounter";
import { useSceneStore } from "../state/sceneStore";
import { CameraViewBar } from "./CameraViewBar";
import { LabelsToggle } from "./LabelsToggle";

export function SceneCanvas() {
  const { t, i18n } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<MountedScene | null>(null);
  const [view, setView] = useState<CameraViewId | null>(null);
  const [aids, setAids] = useState<VisualAids | null>(null);
  const mountScene = useContext(SceneMounterContext);
  const exercise = useSceneStore((state) => state.exercise);
  const startExercise = useSceneStore((state) => state.start);
  const appliedRef = useRef<ExerciseParams | null>(null);
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const labels = labelsRef.current;
    if (!container || !canvas || !labels || !mountScene) {
      return;
    }
    const scene = mountScene(container, canvas, createDomLabelSink(labels, i18n));
    sceneRef.current = scene;
    setView(scene.initialView);
    setAids(scene.initialAids);
    appliedRef.current = scene.initialExercise;
    startExercise(scene.initialExercise);
    return () => {
      sceneRef.current = null;
      scene.dispose();
    };
  }, [mountScene, i18n, startExercise]);
  useEffect(() => {
    const scene = sceneRef.current;
    const previous = appliedRef.current;
    if (!scene || !exercise || !previous || previous === exercise) {
      return;
    }
    appliedRef.current = exercise;
    scene.setExercise(exercise);
    if (previous.exercise !== exercise.exercise) {
      const defaultView = EXERCISES[exercise.exercise].defaultView;
      setView(defaultView);
      scene.setView(defaultView);
    }
  }, [exercise]);
  const selectView = (next: CameraViewId) => {
    setView(next);
    sceneRef.current?.setView(next);
  };
  const toggleLabels = () => {
    if (!aids) {
      return;
    }
    const next = { ...aids, labels: !aids.labels };
    setAids(next);
    sceneRef.current?.setAids(next);
  };
  return (
    <div className="scene" ref={containerRef}>
      <canvas className="scene__canvas" ref={canvasRef} aria-label={t("scene.label")} />
      <div className="scene__labels" ref={labelsRef} aria-hidden="true" />
      {view && <CameraViewBar active={view} onSelect={selectView} />}
      {aids && <LabelsToggle shown={aids.labels} onToggle={toggleLabels} />}
    </div>
  );
}
