/**
 * Port of app/Utils/simulator.py — what-if simulation and the three
 * Conservative / Moderate / Ambitious improvement plans.
 */

import type { Student } from "./features";

export type Predictor = (s: Student) => number;

/** The five features a plan is allowed to move, with the label the UI shows. */
export const DISPLAY_NAMES = {
  Hours_Studied: "Study Hours",
  Sleep_Hours: "Sleep Duration",
  Stress_Level: "Stress Level",
  Attendance: "Attendance",
  Tutoring_Sessions_Per_Week: "Tutoring Sessions",
} as const;

export type PlanFeature = keyof typeof DISPLAY_NAMES;
const PLAN_FEATURES = Object.keys(DISPLAY_NAMES) as PlanFeature[];

/**
 * The ceiling each plan works toward. A plan never pushes a feature past its
 * cap, and never touches a feature already at or beyond it.
 *
 * Stress_Level is the one feature where lower is better, so its cap acts as a
 * floor and every comparison involving it runs the other way round.
 */
const FEATURE_CAPS: Record<PlanFeature, number> = {
  Hours_Studied: 6,
  Sleep_Hours: 8,
  Stress_Level: 3,
  Attendance: 95,
  Tutoring_Sessions_Per_Week: 2,
};

/** How far each plan moves a feature per step, before capping. */
const PLAN_STEPS = {
  Conservative: {
    Hours_Studied: 1,
    Sleep_Hours: 1,
    Stress_Level: -1,
    Attendance: 2,
    Tutoring_Sessions_Per_Week: 1,
  },
  Moderate: {
    Hours_Studied: 2,
    Sleep_Hours: 2,
    Stress_Level: -2,
    Attendance: 5,
    Tutoring_Sessions_Per_Week: 1,
  },
  Ambitious: {
    Hours_Studied: 3,
    Sleep_Hours: 3,
    Stress_Level: -3,
    Attendance: 10,
    Tutoring_Sessions_Per_Week: 2,
  },
} as const;

export type PlanName = keyof typeof PLAN_STEPS;
export const PLAN_NAMES = Object.keys(PLAN_STEPS) as PlanName[];

export interface SimulationResult {
  feature: string;
  currentValue: number | string;
  suggestedValue: number | string;
  currentScore: number;
  newScore: number;
  gain: number;
}

export interface Plan {
  plan: PlanName;
  currentScore: number;
  improvedScore: number;
  gain: number;
  changes: string[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Is this feature below its cap (or, for stress, above its floor)? */
function needsImprovement(student: Student, feature: PlanFeature): boolean {
  const cap = FEATURE_CAPS[feature];
  const value = student[feature];
  return feature === "Stress_Level" ? value > cap : value < cap;
}

/**
 * Build a plan's target values: step each under-performing feature, then clamp
 * it so the suggestion never overshoots the cap.
 */
function buildPlan(student: Student, planName: PlanName): Partial<Record<PlanFeature, number>> {
  const steps = PLAN_STEPS[planName];
  const targets: Partial<Record<PlanFeature, number>> = {};

  for (const feature of PLAN_FEATURES) {
    if (!needsImprovement(student, feature)) continue;
    const stepped = student[feature] + steps[feature];
    targets[feature] =
      feature === "Stress_Level"
        ? clamp(stepped, FEATURE_CAPS.Stress_Level, 10)
        : clamp(stepped, 0, FEATURE_CAPS[feature]);
  }

  return targets;
}

/** Score the profile before and after changing exactly one field. */
export function simulateChange(
  student: Student,
  feature: keyof Student,
  newValue: number | string,
  predict: Predictor,
): SimulationResult {
  const modified = { ...student, [feature]: newValue } as Student;
  const currentScore = predict(student);
  const newScore = predict(modified);
  return {
    feature,
    currentValue: student[feature],
    suggestedValue: newValue,
    currentScore: round2(currentScore),
    newScore: round2(newScore),
    gain: round2(newScore - currentScore),
  };
}

function simulatePlan(student: Student, predict: Predictor, planName: PlanName): Plan {
  const targets = buildPlan(student, planName);
  const improved = { ...student };
  const changes: string[] = [];

  for (const [key, target] of Object.entries(targets) as [PlanFeature, number][]) {
    const current = student[key];
    const isImprovement = key === "Stress_Level" ? current > target : current < target;
    if (isImprovement) {
      improved[key] = target;
      changes.push(`${DISPLAY_NAMES[key]}: ${current} → ${target}`);
    }
  }

  const currentScore = predict(student);
  const improvedScore = predict(improved);
  return {
    plan: planName,
    currentScore: round2(currentScore),
    improvedScore: round2(improvedScore),
    gain: round2(improvedScore - currentScore),
    changes,
  };
}

export function generateImprovementPlans(student: Student, predict: Predictor): Plan[] {
  return PLAN_NAMES.map((name) => simulatePlan(student, predict, name));
}
