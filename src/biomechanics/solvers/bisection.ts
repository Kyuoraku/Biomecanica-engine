export type BisectionOutcome = "found" | "belowRange" | "aboveRange";

export type BisectionResult = {
  value: number;
  outcome: BisectionOutcome;
};

export function bisectIncreasing(
  error: (value: number) => number,
  low: number,
  high: number,
  iterations: number,
): BisectionResult {
  if (error(low) > 0) {
    return { value: low, outcome: "belowRange" };
  }
  if (error(high) < 0) {
    return { value: high, outcome: "aboveRange" };
  }
  let below = low;
  let above = high;
  for (let step = 0; step < iterations; step += 1) {
    const middle = (below + above) / 2;
    if (error(middle) < 0) {
      below = middle;
    } else {
      above = middle;
    }
  }
  return { value: (below + above) / 2, outcome: "found" };
}

export function largestPassing(
  passes: (value: number) => boolean,
  low: number,
  high: number,
  iterations: number,
): number {
  let good = low;
  let bad = high;
  for (let step = 0; step < iterations; step += 1) {
    const middle = (good + bad) / 2;
    if (passes(middle)) {
      good = middle;
    } else {
      bad = middle;
    }
  }
  return good;
}

export function smallestPassing(
  passes: (value: number) => boolean,
  low: number,
  high: number,
  iterations: number,
): number {
  let bad = low;
  let good = high;
  for (let step = 0; step < iterations; step += 1) {
    const middle = (bad + good) / 2;
    if (passes(middle)) {
      good = middle;
    } else {
      bad = middle;
    }
  }
  return good;
}
