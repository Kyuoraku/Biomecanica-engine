import { useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { CameraViewId } from "../../constants/cameraViews";
import type { MountedScene } from "../../scene/mountScene";
import { SceneMounterContext } from "../sceneMounter";
import { CameraViewBar } from "./CameraViewBar";

export function SceneCanvas() {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<MountedScene | null>(null);
  const [view, setView] = useState<CameraViewId | null>(null);
  const mountScene = useContext(SceneMounterContext);
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !mountScene) {
      return;
    }
    const scene = mountScene(container, canvas);
    sceneRef.current = scene;
    setView(scene.initialView);
    return () => {
      sceneRef.current = null;
      scene.dispose();
    };
  }, [mountScene]);
  const selectView = (next: CameraViewId) => {
    setView(next);
    sceneRef.current?.setView(next);
  };
  return (
    <div className="scene" ref={containerRef}>
      <canvas className="scene__canvas" ref={canvasRef} aria-label={t("scene.label")} />
      {view && <CameraViewBar active={view} onSelect={selectView} />}
    </div>
  );
}
