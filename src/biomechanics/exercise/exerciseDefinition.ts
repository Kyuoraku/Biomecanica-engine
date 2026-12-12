import type { SquatBar } from "../../constants/squat";

export type MovementPattern = "squat" | "hinge" | "standing";

export type ExerciseDefinition = {
  pattern: MovementPattern;
  bar: SquatBar | null;
};
