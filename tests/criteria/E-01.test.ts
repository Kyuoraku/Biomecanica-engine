import { readFileSync } from "node:fs";
import { MOUSE, TOUCH } from "three";
import { describe, expect, it } from "vitest";
import {
  CAMERA_MAX_DISTANCE_M,
  CAMERA_MIN_DISTANCE_M,
  GRID_CELL_M,
  GRID_SIZE_M,
} from "../../src/constants/scene";
import { createCamera } from "../../src/scene/camera/createCamera";
import { createCameraControls } from "../../src/scene/camera/createCameraControls";
import { resizeViewport } from "../../src/scene/camera/resizeViewport";
import { createGrid, gridDivisions } from "../../src/scene/stage/createGrid";
import {
  ALTERNATIVE_GRID_SIZES_M,
  CELL_PRECISION_DIGITS,
  DISTANCE_TOLERANCE_M,
  FAR_CAMERA_POSITION,
  INVALID_VIEWPORTS,
  NEAR_CAMERA_POSITION,
  PRECISION_DIGITS,
  VIEWPORTS,
} from "../constants/scene";

function gridCellSize(sizeM: number): number {
  const grid = createGrid(sizeM);
  const positions = grid.geometry.getAttribute("position");
  const xs = new Set<number>();
  for (let index = 0; index < positions.count; index += 1) {
    xs.add(Number(positions.getX(index).toFixed(PRECISION_DIGITS)));
  }
  const sorted = [...xs].sort((a, b) => a - b);
  return (sorted[1] ?? 0) - (sorted[0] ?? 0);
}

function fakeRenderer() {
  const calls: [number, number][] = [];
  return { calls, setSize: (width: number, height: number) => calls.push([width, height]) };
}

describe("E-01 Escena base", () => {
  it("[E-01.1][feliz] la cámara se rota, se hace zoom y se desplaza con mouse y con touch", () => {
    const controls = createCameraControls(createCamera(1), document.createElement("canvas"));
    expect(controls.enableRotate && controls.enableZoom && controls.enablePan).toBe(true);
    expect(controls.mouseButtons).toEqual({
      LEFT: MOUSE.ROTATE,
      MIDDLE: MOUSE.DOLLY,
      RIGHT: MOUSE.PAN,
    });
    expect(controls.touches).toEqual({ ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN });
    const css = readFileSync("src/styles/base.css", "utf-8");
    expect(css).toMatch(/\.scene__canvas\s*\{[^}]*touch-action:\s*none/);
    controls.dispose();
  });

  it("[E-01.1][triste] el zoom no deja meter la cámara dentro del modelo ni perderla a lo lejos", () => {
    const camera = createCamera(1);
    const controls = createCameraControls(camera, document.createElement("canvas"));
    camera.position.set(FAR_CAMERA_POSITION.x, FAR_CAMERA_POSITION.y, FAR_CAMERA_POSITION.z);
    controls.update();
    expect(camera.position.distanceTo(controls.target)).toBeLessThanOrEqual(
      CAMERA_MAX_DISTANCE_M + DISTANCE_TOLERANCE_M,
    );
    camera.position.set(NEAR_CAMERA_POSITION.x, NEAR_CAMERA_POSITION.y, NEAR_CAMERA_POSITION.z);
    controls.update();
    expect(camera.position.distanceTo(controls.target)).toBeGreaterThanOrEqual(
      CAMERA_MIN_DISTANCE_M - DISTANCE_TOLERANCE_M,
    );
    controls.dispose();
  });

  it("[E-01.2][feliz] la grilla tiene celdas de 10 cm", () => {
    expect(gridDivisions(GRID_SIZE_M, GRID_CELL_M) * GRID_CELL_M).toBeCloseTo(
      GRID_SIZE_M,
      PRECISION_DIGITS,
    );
    expect(gridCellSize(GRID_SIZE_M)).toBeCloseTo(GRID_CELL_M, CELL_PRECISION_DIGITS);
    expect(createGrid().position.y).toBe(0);
  });

  it("[E-01.2][triste] con otro tamaño de grilla las celdas siguen midiendo 10 cm", () => {
    for (const size of ALTERNATIVE_GRID_SIZES_M) {
      expect(gridCellSize(size)).toBeCloseTo(GRID_CELL_M, CELL_PRECISION_DIGITS);
    }
  });

  it("[E-01.3][feliz] la escena toma el tamaño del contenedor y la cámara su proporción", () => {
    for (const { width, height } of VIEWPORTS) {
      const renderer = fakeRenderer();
      const camera = createCamera(1);
      expect(resizeViewport(renderer, camera, width, height)).toBe(true);
      expect(renderer.calls).toEqual([[width, height]]);
      expect(camera.aspect).toBeCloseTo(width / height, PRECISION_DIGITS);
    }
  });

  it("[E-01.3][triste] un contenedor sin tamaño no cambia nada ni deja la cámara con NaN", () => {
    for (const { width, height } of INVALID_VIEWPORTS) {
      const renderer = fakeRenderer();
      const camera = createCamera(1);
      expect(resizeViewport(renderer, camera, width, height)).toBe(false);
      expect(renderer.calls).toEqual([]);
      expect(camera.aspect).toBe(1);
    }
  });
});
