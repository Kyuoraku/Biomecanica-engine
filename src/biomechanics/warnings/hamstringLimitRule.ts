import type { WarningRule } from "./warningRule";

export const hamstringLimitRule: WarningRule = {
  id: "hamstringLimit",
  applies: (pose, _model, exercise) => exercise.pattern === "hinge" && pose.compensationRad > 0,
};
