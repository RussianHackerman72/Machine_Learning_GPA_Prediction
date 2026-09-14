/**
 * Feature engineering + one-hot encoding — the TypeScript counterpart of
 * app/Utils/predictor.py's `createEngineeredFeatures` and the `get_dummies`
 * step that follows it.
 */

export interface Student {
  Age: number;
  Hours_Studied: number;
  Attendance: number;
  Sleep_Hours: number;
  Stress_Level: number;
  Screen_Time: number;
  Previous_GPA: number;
  Tutoring_Sessions_Per_Week: number;
  Exam_Anxiety_Score: number;
  Gender: string;
  Part_Time_Job: string;
  Study_Method: string;
  Diet_Quality: string;
  Internet_Quality: string;
  Extracurricular: string;
  Family_Income_Level: string;
}

export type NumericField =
  | "Age"
  | "Hours_Studied"
  | "Attendance"
  | "Sleep_Hours"
  | "Stress_Level"
  | "Screen_Time"
  | "Previous_GPA"
  | "Tutoring_Sessions_Per_Week"
  | "Exam_Anxiety_Score";

export type CategoricalField =
  | "Gender"
  | "Part_Time_Job"
  | "Study_Method"
  | "Diet_Quality"
  | "Internet_Quality"
  | "Extracurricular"
  | "Family_Income_Level";

/**
 * Every level each categorical column takes, in the sorted order pandas used at
 * training time. The FIRST entry of each list is the reference level that
 * `get_dummies(drop_first=True)` dropped, so it is encoded as all-zeros and has
 * no dummy column of its own.
 */
export const CATEGORY_LEVELS: Record<CategoricalField, string[]> = {
  Gender: ["Female", "Male", "Non-Binary"],
  Part_Time_Job: ["No", "Yes"],
  Study_Method: ["Hybrid", "Offline", "Online"],
  Diet_Quality: ["Average", "Good", "Poor"],
  Internet_Quality: ["Average", "Excellent", "Good", "Poor"],
  Extracurricular: ["No", "Yes"],
  Family_Income_Level: ["High", "Low", "Middle"],
};

export const DEFAULT_STUDENT: Student = {
  Age: 20,
  Hours_Studied: 10,
  Attendance: 80,
  Sleep_Hours: 7,
  Stress_Level: 5,
  Screen_Time: 5,
  Previous_GPA: 3.0,
  Tutoring_Sessions_Per_Week: 2,
  Exam_Anxiety_Score: 5,
  Gender: "Female",
  Part_Time_Job: "No",
  Study_Method: "Online",
  Diet_Quality: "Good",
  Internet_Quality: "Good",
  Extracurricular: "No",
  Family_Income_Level: "Middle",
};

/**
 * The six derived features the model was trained on. Kept in lockstep with
 * `createEngineeredFeatures` in app/Utils/predictor.py — change one, change both.
 */
export function engineeredFeatures(s: Student): Record<string, number> {
  return {
    Study_Efficiency: s.Hours_Studied / (s.Stress_Level + 1),
    Sleep_Study_Balance: s.Sleep_Hours * s.Hours_Studied,
    Anxiety_Attendance: s.Exam_Anxiety_Score * s.Attendance,
    Academic_Consistency: s.Previous_GPA / s.Attendance,
    Productivity_Score: s.Hours_Studied + s.Attendance / 10 + s.Sleep_Hours,
    Stress_per_Study_Hour: s.Stress_Level / (s.Hours_Studied + 1),
  };
}

/**
 * Build the dense, correctly-ordered vector the booster expects.
 *
 * `featureNames` comes from the model itself, so the ordering contract is owned
 * by the trained artefact rather than duplicated here. Any name the student
 * doesn't produce a value for is a dropped reference level and stays 0 — which
 * is exactly how pandas encoded it during training.
 */
export function toFeatureVector(s: Student, featureNames: string[]): number[] {
  const values: Record<string, number> = {
    Age: s.Age,
    Hours_Studied: s.Hours_Studied,
    Attendance: s.Attendance,
    Sleep_Hours: s.Sleep_Hours,
    Stress_Level: s.Stress_Level,
    Screen_Time: s.Screen_Time,
    Previous_GPA: s.Previous_GPA,
    Tutoring_Sessions_Per_Week: s.Tutoring_Sessions_Per_Week,
    Exam_Anxiety_Score: s.Exam_Anxiety_Score,
    ...engineeredFeatures(s),
  };

  for (const field of Object.keys(CATEGORY_LEVELS) as CategoricalField[]) {
    const selected = s[field];
    for (const level of CATEGORY_LEVELS[field].slice(1)) {
      values[`${field}_${level}`] = selected === level ? 1 : 0;
    }
  }

  // Narrow to float32, matching how XGBoost stores and compares feature values.
  // The split thresholds are narrowed the same way in parseBooster, so a value
  // that sits exactly on a split lands on the same side as it did in Python.
  return featureNames.map((name) => Math.fround(values[name] ?? 0));
}
