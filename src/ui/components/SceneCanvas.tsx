import { useContext, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { SceneMounterContext } from "../sceneMounter";

export function SceneCanvas() {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mountScene = useContext(SceneMounterContext);
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !mountScene) {
      return;
    }
    const scene = mountScene(container, canvas);
    return () => scene.dispose();
  }, [mountScene]);
  return (
    <div className="scene" ref={containerRef}>
      <canvas className="scene__canvas" ref={canvasRef} aria-label={t("scene.label")} />
    </div>
  );
}
