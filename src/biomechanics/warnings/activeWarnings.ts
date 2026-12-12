import type { WarningId } from "../../constants/warnings";
import type { ExerciseDefinition } from "../exercise/exerciseDefinition";
import type { BodyModel } from "../model/bodyModel";
import type { Pose } from "../solvers/poseSolver";
import { ankleLimitsKneeRule } from "./ankleLimitsKneeRule";
import { frontBarRollsRule } from "./frontBarRollsRule";
import { goodMorningRule } from "./goodMorningRule";
import { hamstringLimitRule } from "./hamstringLimitRule";
import { noBalanceRule } from "./noBalanceRule";
import { squatPelvicCompensationRule } from "./squatPelvicCompensationRule";
import type { WarningRule } from "./warningRule";

export const WARNING_RULES: readonly WarningRule[] = [
  squatPelvicCompensationRule,
  hamstringLimitRule,
  ankleLimitsKneeRule,
  frontBarRollsRule,
  goodMorningRule,
  noBalanceRule,
];

export function activeWarnings(
  pose: Pose,
  model: BodyModel,
  exercise: ExerciseDefinition,
  rules: readonly WarningRule[] = WARNING_RULES,
): WarningId[] {
  return rules.filter((rule) => rule.applies(pose, model, exercise)).map((rule) => rule.id);
}
