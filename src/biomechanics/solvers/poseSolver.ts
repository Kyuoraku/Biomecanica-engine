import type { SagittalAngles, SagittalJoints } from "../kinematics/forwardKinematics";
import type { Vec2 } from "../kinematics/vector";
import type { Vec3 } from "../kinematics/vector3";
import type { BodyModel } from "../model/bodyModel";

export type ExerciseInput = {
  progress: number;
  range: number;
  loadFraction: number;
};

export type SolverStatus = "ok" | "fallsBackward" | "fallsForward";

export type ScapulaState = {
  medialDistance: number;
  vertical: number;
};

export type Pose = {
  joints: SagittalJoints;
  arms: { shoulder: Vec3; elbow: Vec3; wrist: Vec3 };
  angles: SagittalAngles & { pelvicTiltRad: number };
  scapula: ScapulaState;
  bar: Vec2 | null;
  centerOfMass: Vec2;
  compensationRad: number;
  hipFlexionRad: number;
  depth: { requestedRad: number; reachedRad: number; limited: boolean };
  solverStatus: SolverStatus;
};

export interface PoseSolver {
  solve(model: BodyModel, input: ExerciseInput): Pose;
}
