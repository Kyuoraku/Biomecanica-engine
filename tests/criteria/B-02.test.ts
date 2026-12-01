import { describe, expect, it } from "vitest";
import {
  forwardKinematics,
  type SagittalAngles,
} from "../../src/biomechanics/kinematics/forwardKinematics";
import type { Vec2 } from "../../src/biomechanics/kinematics/vector";
import { buildModel } from "../../src/biomechanics/model/buildModel";
import { PRESET_IDS, PRESETS } from "../../src/constants/presets";
import {
  ALMOST_HORIZONTAL_THIGH_DEG,
  ANGLE_SAMPLES_DEG,
  DEGREE,
  EXTREME_ANGLES_RAD,
  HORIZONTAL_THIGH_DEG,
  POSITION_PRECISION_DIGITS,
  SMALL_SHIN_ANGLE_DEG,
  ZERO_ANGLES,
} from "../constants/kinematics";

function distance(from: Vec2, to: Vec2): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

function expectSegmentsKeepLength(presetId: (typeof PRESET_IDS)[number], angles: SagittalAngles) {
  const model = buildModel(PRESETS[presetId]);
  const joints = forwardKinematics(model, angles);
  expect(distance(joints.ankle, joints.knee)).toBeCloseTo(
    model.lengths.tibia,
    POSITION_PRECISION_DIGITS,
  );
  expect(distance(joints.knee, joints.hip)).toBeCloseTo(
    model.lengths.femur,
    POSITION_PRECISION_DIGITS,
  );
  expect(distance(joints.hip, joints.shoulder)).toBeCloseTo(
    model.lengths.torso,
    POSITION_PRECISION_DIGITS,
  );
}

describe("B-02 Cinemática directa sagital", () => {
  it("[B-02.1][feliz] con α = ψ = β = 0 las articulaciones quedan alineadas sobre la vertical del tobillo", () => {
    for (const id of PRESET_IDS) {
      const model = buildModel(PRESETS[id]);
      const joints = forwardKinematics(model, ZERO_ANGLES);
      for (const joint of Object.values(joints)) {
        expect(joint.x).toBeCloseTo(0, POSITION_PRECISION_DIGITS);
      }
      expect(joints.ankle.y).toBeCloseTo(model.lengths.ankleHeight, POSITION_PRECISION_DIGITS);
      expect(joints.knee.y).toBeGreaterThan(joints.ankle.y);
      expect(joints.hip.y).toBeGreaterThan(joints.knee.y);
      expect(joints.shoulder.y).toBeGreaterThan(joints.hip.y);
      expect(joints.headCenter.y).toBeGreaterThan(joints.shoulder.y);
      expect(joints.headCenter.y).toBeLessThan(model.height);
    }
  });

  it("[B-02.1][triste] con cualquier ángulo distinto de cero la articulación de arriba sale de la vertical", () => {
    const model = buildModel(PRESETS.average);
    const smallShin = forwardKinematics(model, {
      ...ZERO_ANGLES,
      shinRad: SMALL_SHIN_ANGLE_DEG * DEGREE,
    });
    expect(smallShin.knee.x).toBeGreaterThan(0);
    expect(smallShin.ankle.x).toBe(0);
    const leanedTorso = forwardKinematics(model, {
      ...ZERO_ANGLES,
      torsoRad: SMALL_SHIN_ANGLE_DEG * DEGREE,
    });
    expect(leanedTorso.hip.x).toBeCloseTo(0, POSITION_PRECISION_DIGITS);
    expect(leanedTorso.shoulder.x).toBeGreaterThan(0);
    expect(leanedTorso.headCenter.x).toBeGreaterThan(leanedTorso.shoulder.x);
  });

  it("[B-02.2][feliz] los segmentos conservan su largo para cualquier combinación de ángulos", () => {
    for (const id of PRESET_IDS) {
      for (const shin of ANGLE_SAMPLES_DEG) {
        for (const thigh of ANGLE_SAMPLES_DEG) {
          for (const torso of ANGLE_SAMPLES_DEG) {
            expectSegmentsKeepLength(id, {
              shinRad: shin * DEGREE,
              thighRad: thigh * DEGREE,
              torsoRad: torso * DEGREE,
            });
          }
        }
      }
    }
  });

  it("[B-02.2][triste] con ángulos fuera de lo fisiológico los segmentos tampoco se estiran ni dan NaN", () => {
    for (const angle of EXTREME_ANGLES_RAD) {
      const angles = { shinRad: angle, thighRad: -angle, torsoRad: angle };
      expectSegmentsKeepLength("longFemur", angles);
      const joints = forwardKinematics(buildModel(PRESETS.longFemur), angles);
      for (const joint of Object.values(joints)) {
        expect(Number.isFinite(joint.x) && Number.isFinite(joint.y)).toBe(true);
      }
    }
  });

  it("[B-02.3][feliz] con ψ = 90° el muslo queda horizontal y la cadera detrás de la rodilla", () => {
    for (const shin of ANGLE_SAMPLES_DEG) {
      const model = buildModel(PRESETS.average);
      const joints = forwardKinematics(model, {
        ...ZERO_ANGLES,
        shinRad: shin * DEGREE,
        thighRad: HORIZONTAL_THIGH_DEG * DEGREE,
      });
      expect(joints.hip.y).toBeCloseTo(joints.knee.y, POSITION_PRECISION_DIGITS);
      expect(joints.hip.x).toBeCloseTo(
        joints.knee.x - model.lengths.femur,
        POSITION_PRECISION_DIGITS,
      );
    }
  });

  it("[B-02.3][triste] con ψ = 89° el muslo todavía no está horizontal y con ψ = −90° la cadera queda delante", () => {
    const model = buildModel(PRESETS.average);
    const almost = forwardKinematics(model, {
      ...ZERO_ANGLES,
      thighRad: ALMOST_HORIZONTAL_THIGH_DEG * DEGREE,
    });
    expect(almost.hip.y).toBeGreaterThan(almost.knee.y);
    const reversed = forwardKinematics(model, {
      ...ZERO_ANGLES,
      thighRad: -HORIZONTAL_THIGH_DEG * DEGREE,
    });
    expect(reversed.hip.x).toBeGreaterThan(reversed.knee.x);
  });
});
