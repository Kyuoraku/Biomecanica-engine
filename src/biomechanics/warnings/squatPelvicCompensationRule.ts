import type { WarningRule } from "./warningRule";

export const squatPelvicCompensationRule: WarningRule = {
  id: "squatPelvicCompensation",
  applies: (pose, _model, exercise) => exercise.pattern === "squat" && pose.compensationRad > 0,
};
