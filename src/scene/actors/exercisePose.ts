import type { BodyModel } from "../../biomechanics/model/bodyModel";
import { createHingeSolver } from "../../biomechanics/solvers/hinge/hingeSolver";
import type { Pose, PoseSolver } from "../../biomechanics/solvers/poseSolver";
import { createSquatSolver } from "../../biomechanics/solvers/squat/squatSolver";
import { createPelvicTiltSolver } from "../../biomechanics/solvers/standing/pelvicTiltSolver";
import { createScapulaSolver } from "../../biomechanics/solvers/standing/scapulaSolver";
import { EXERCISES, type ExerciseId, type ExerciseSolver } from "../../constants/exercises";
import type { GripMode } from "../../constants/grips";
import { defaultExerciseParams, type ExerciseParams } from "../../exercise/exerciseParams";

export type ExercisePoser = {
  grip: GripMode;
  kind: ExerciseSolver["kind"];
  loadFraction: number;
  poseAt(progress: number): Pose;
};

function solverFor(solver: ExerciseSolver): PoseSolver {
  switch (solver.kind) {
    case "squat":
      return createSquatSolver(solver.bar);
    case "hinge":
      return createHingeSolver();
    case "pelvicTilt":
      return createPelvicTiltSolver();
    case "scapula":
      return createScapulaSolver(solver.mode);
  }
}

export function createExercisePoser(
  model: BodyModel,
  exerciseId: ExerciseId,
  params: ExerciseParams = defaultExerciseParams(exerciseId),
): ExercisePoser {
  const exercise = EXERCISES[exerciseId];
  const solver = solverFor(exercise.solver);
  return {
    grip: exercise.grip,
    kind: exercise.solver.kind,
    loadFraction: params.load,
    poseAt: (progress) =>
      solver.solve(model, { progress, range: params.range, loadFraction: params.load }),
  };
}
