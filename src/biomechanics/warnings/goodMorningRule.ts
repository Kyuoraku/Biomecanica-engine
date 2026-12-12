import { GOOD_MORNING_TORSO_RAD } from "../../constants/warnings";
import type { WarningRule } from "./warningRule";

export const goodMorningRule: WarningRule = {
  id: "goodMorning",
  applies: (pose, _model, exercise) =>
    (exercise.bar === "highBar" || exercise.bar === "lowBar") &&
    pose.angles.torsoRad > GOOD_MORNING_TORSO_RAD,
};
