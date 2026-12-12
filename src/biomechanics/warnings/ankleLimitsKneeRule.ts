import {
  DORSIFLEXION_AT_LIMIT_TOLERANCE_RAD,
  LIMITED_ANKLE_THRESHOLD_RAD,
} from "../../constants/warnings";
import type { WarningRule } from "./warningRule";

export const ankleLimitsKneeRule: WarningRule = {
  id: "ankleLimitsKnee",
  applies: (pose, model) => {
    const maximum = model.limits.ankleDorsiflexionRad;
    return (
      maximum < LIMITED_ANKLE_THRESHOLD_RAD &&
      pose.angles.shinRad >= maximum - DORSIFLEXION_AT_LIMIT_TOLERANCE_RAD
    );
  },
};
