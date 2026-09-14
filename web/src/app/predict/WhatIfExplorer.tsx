"use client";

import { useState } from "react";

import { CATEGORY_LEVELS, type Student } from "@/lib/features";
import { simulateChange, type Predictor } from "@/lib/simulator";

const NUMERIC_OPTIONS = {
  Hours_Studied: { label: "Study Hours", min: 0, max: 50 },
  Sleep_Hours: { label: "Sleep Hours", min: 0, max: 12 },
  Attendance: { label: "Attendance (%)", min: 0, max: 100 },
  Stress_Level: { label: "Stress Level", min: 0, max: 10 },
  Screen_Time: { label: "Screen Time", min: 0, max: 15 },
  Tutoring_Sessions_Per_Week: { label: "Tutoring Sessions", min: 0, max: 10 },
  Exam_Anxiety_Score: { label: "Exam Anxiety Score", min: 0, max: 10 },
} as const;

const CATEGORICAL_OPTIONS = {
  Diet_Quality: { label: "Diet Quality" },
  Study_Method: { label: "Study Method" },
  Internet_Quality: { label: "Internet Quality" },
} as const;

type NumericKey = keyof typeof NUMERIC_OPTIONS;
type CategoricalKey = keyof typeof CATEGORICAL_OPTIONS;
type FeatureKey = NumericKey | CategoricalKey;

const ALL_KEYS = [
  ...(Object.keys(NUMERIC_OPTIONS) as NumericKey[]),
  ...(Object.keys(CATEGORICAL_OPTIONS) as CategoricalKey[]),
];

const labelFor = (key: FeatureKey) =>
  key in NUMERIC_OPTIONS
    ? NUMERIC_OPTIONS[key as NumericKey].label
    : CATEGORICAL_OPTIONS[key as CategoricalKey].label;

/**
 * Drag one factor and watch the predicted score move, holding every other
 * factor at the student's real values.
 *
 * Each feature keeps its own simulated value, so switching features and coming
 * back doesn't silently reset what you were exploring.
 */
export function WhatIfExplorer({
  student,
  predict,
}: {
  student: Student;
  predict: Predictor;
}) {
  const [feature, setFeature] = useState<FeatureKey>("Hours_Studied");
  const [overrides, setOverrides] = useState<Partial<Record<FeatureKey, number | string>>>({});

  const baseline = student[feature];
  const simulated = overrides[feature] ?? baseline;
  const result = simulateChange(student, feature, simulated, predict);
  const isNumeric = feature in NUMERIC_OPTIONS;

  return (
    <section>
      <h3 style={{ fontSize: 18, marginBottom: 4 }}>🔬 What-If Explorer</h3>
      <p className="caption" style={{ marginTop: 0, marginBottom: 16 }}>
        Change a single factor to see its effect on your predicted score — independent of the plans
        above.
      </p>

      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,2fr)" }}>
        <label className="field">
          <span className="field-label">Feature to test</span>
          <select
            value={feature}
            onChange={(e) => setFeature(e.target.value as FeatureKey)}
          >
            {ALL_KEYS.map((key) => (
              <option key={key} value={key}>
                {labelFor(key)}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">
            Simulated {labelFor(feature)}: <b style={{ color: "var(--text)" }}>{simulated}</b>
          </span>
          {isNumeric ? (
            <input
              type="range"
              min={NUMERIC_OPTIONS[feature as NumericKey].min}
              max={NUMERIC_OPTIONS[feature as NumericKey].max}
              step={1}
              value={Number(simulated)}
              onChange={(e) =>
                setOverrides((prev) => ({ ...prev, [feature]: Number(e.target.value) }))
              }
            />
          ) : (
            <select
              value={String(simulated)}
              onChange={(e) => setOverrides((prev) => ({ ...prev, [feature]: e.target.value }))}
            >
              {CATEGORY_LEVELS[feature as CategoricalKey].map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          )}
        </label>
      </div>

      <div className="grid grid-2">
        <div className="metric">
          <div className="metric-label">
            Baseline — {labelFor(feature)}: {String(baseline)}
          </div>
          <div className="metric-value">{result.currentScore.toFixed(2)}</div>
        </div>
        <div className="metric">
          <div className="metric-label">
            Simulated — {labelFor(feature)}: {String(simulated)}
          </div>
          <div className="metric-value">{result.newScore.toFixed(2)}</div>
          <div className={`metric-delta${result.gain < 0 ? " negative" : ""}`}>
            {result.gain > 0 ? "▲ +" : result.gain < 0 ? "▼ " : "– "}
            {result.gain}
          </div>
        </div>
      </div>
    </section>
  );
}
