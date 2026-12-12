import { FRONT_BAR_ROLL_TORSO_RAD } from "../../constants/warnings";
import type { WarningRule } from "./warningRule";

export const frontBarRollsRule: WarningRule = {
  id: "frontBarRolls",
  applies: (pose, _model, exercise) =>
    exercise.bar === "frontBar" && pose.angles.torsoRad > FRONT_BAR_ROLL_TORSO_RAD,
};
