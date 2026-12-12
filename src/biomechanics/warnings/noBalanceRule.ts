import type { WarningRule } from "./warningRule";

export const noBalanceRule: WarningRule = {
  id: "noBalance",
  applies: (pose) => pose.solverStatus !== "ok",
};
