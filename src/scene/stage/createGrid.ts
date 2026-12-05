import { GridHelper } from "three";
import {
  GRID_CELL_M,
  GRID_COLOR_MAJOR,
  GRID_COLOR_MINOR,
  GRID_SIZE_M,
} from "../../constants/scene";

export function gridDivisions(sizeM: number, cellM: number): number {
  return Math.round(sizeM / cellM);
}

export function createGrid(sizeM: number = GRID_SIZE_M): GridHelper {
  const grid = new GridHelper(
    sizeM,
    gridDivisions(sizeM, GRID_CELL_M),
    GRID_COLOR_MAJOR,
    GRID_COLOR_MINOR,
  );
  grid.position.y = 0;
  return grid;
}
