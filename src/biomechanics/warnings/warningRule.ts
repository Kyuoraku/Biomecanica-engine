import type { WarningId } from "../../constants/warnings";
import type { ExerciseDefinition } from "../exercise/exerciseDefinition";
import type { BodyModel } from "../model/bodyModel";
import type { Pose } from "../solvers/poseSolver";

export interface WarningRule {
  id: WarningId;
  applies(pose: Pose, model: BodyModel, exercise: ExerciseDefinition): boolean;
}
