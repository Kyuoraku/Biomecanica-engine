import type { BodyModel } from "../../biomechanics/model/bodyModel";
import type { Pose } from "../../biomechanics/solvers/poseSolver";
import { createSquatSolver } from "../../biomechanics/solvers/squat/squatSolver";
import { type ExerciseId, SQUAT_EXERCISES } from "../../constants/exercises";
import type { SquatBar } from "../../constants/squat";

export type ExercisePoser = {
  bar: SquatBar;
  poseAt(progress: number): Pose;
};

export function createExercisePoser(model: BodyModel, exerciseId: ExerciseId): ExercisePoser {
  const exercise = SQUAT_EXERCISES[exerciseId];
  const solver = createSquatSolver(exercise.bar);
  return {
    bar: exercise.bar,
    poseAt: (progress) =>
      solver.solve(model, {
        progress,
        range: exercise.rangeRad,
        loadFraction: exercise.loadFraction,
      }),
  };
}
