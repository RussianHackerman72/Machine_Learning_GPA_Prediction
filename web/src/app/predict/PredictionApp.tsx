"use client";

import { useCallback, useMemo, useState } from "react";

import { WhatIfExplorer } from "./WhatIfExplorer";
import { ProjectionChart } from "@/components/charts/ProjectionChart";
import { analyzeStudent, type Analysis } from "@/lib/advisor";
import {
  CATEGORY_LEVELS,
  DEFAULT_STUDENT,
  type CategoricalField,
  type NumericField,
  type Student,
} from "@/lib/features";
import { generateImprovementPlans, type Plan } from "@/lib/simulator";
import { useModel } from "@/lib/useModel";

/** Input ranges mirror the number_input bounds from the Streamlit form. */
const NUMERIC_FIELDS: {
  key: NumericField;
  label: string;
  min: number;
  max: number;
  step: number;
}[] = [
  { key: "Age", label: "Age", min: 15, max: 40, step: 1 },
  { key: "Previous_GPA", label: "Previous GPA", min: 0, max: 4, step: 0.1 },
  { key: "Hours_Studied", label: "Hours Studied", min: 0, max: 50, step: 1 },
  { key: "Tutoring_Sessions_Per_Week", label: "Tutoring Sessions", min: 0, max: 10, step: 1 },
  { key: "Attendance", label: "Attendance (%)", min: 0, max: 100, step: 1 },
  { key: "Sleep_Hours", label: "Sleep Hours", min: 0, max: 12, step: 1 },
  { key: "Screen_Time", label: "Screen Time", min: 0, max: 15, step: 1 },
  { key: "Stress_Level", label: "Stress Level", min: 0, max: 10, step: 1 },
  { key: "Exam_Anxiety_Score", label: "Exam Anxiety Score", min: 0, max: 10, step: 1 },
];

const CATEGORICAL_FIELDS: { key: CategoricalField; label: string }[] = [
  { key: "Gender", label: "Gender" },
  { key: "Diet_Quality", label: "Diet Quality" },
  { key: "Study_Method", label: "Study Method" },
  { key: "Internet_Quality", label: "Internet Quality" },
  { key: "Part_Time_Job", label: "Part-Time Job" },
  { key: "Extracurricular", label: "Extracurricular" },
  { key: "Family_Income_Level", label: "Family Income Level" },
];

const PLAN_ICONS: Record<string, string> = {
  Conservative: "🌱",
  Moderate: "🌿",
  Ambitious: "🌳",
};

interface Report {
  student: Student;
  analysis: Analysis;
  plans: Plan[];
}

export function PredictionApp() {
  const { status, error, predictScore } = useModel();
  const [form, setForm] = useState<Student>(DEFAULT_STUDENT);
  const [report, setReport] = useState<Report | null>(null);
  const [activePlan, setActivePlan] = useState(0);

  const setNumeric = useCallback((key: NumericField, raw: string) => {
    // Keep an empty box usable while typing rather than snapping it to 0.
    const value = raw === "" ? 0 : Number(raw);
    if (Number.isNaN(value)) return;
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const runPrediction = useCallback(() => {
    const student = { ...form };
    const score = predictScore(student);
    setReport({
      student,
      analysis: analyzeStudent(student, score),
      plans: generateImprovementPlans(student, predictScore),
    });
    setActivePlan(0);
  }, [form, predictScore]);

  const projection = useMemo(() => {
    if (!report) return null;
    const [conservative, moderate, ambitious] = report.plans;
    return {
      labels: ["Current", "Conservative", "Moderate", "Ambitious"],
      scores: [
        conservative.currentScore,
        conservative.improvedScore,
        moderate.improvedScore,
        ambitious.improvedScore,
      ],
    };
  }, [report]);

  return (
    <>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>🧠 Student Score Prediction</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Fill in the student profile below. The model runs entirely in your browser — nothing you
        enter is sent anywhere.
      </p>

      {status === "error" && (
        <div className="callout error">
          Could not load the model: {error}. Try reloading the page.
        </div>
      )}

      <hr className="rule" />

      <div className="grid grid-2">
        <div>
          {NUMERIC_FIELDS.slice(0, 5).map((field) => (
            <NumberField key={field.key} field={field} value={form[field.key]} onChange={setNumeric} />
          ))}
        </div>
        <div>
          {NUMERIC_FIELDS.slice(5).map((field) => (
            <NumberField key={field.key} field={field} value={form[field.key]} onChange={setNumeric} />
          ))}
        </div>
      </div>

      <details className="expander" style={{ marginTop: 6 }}>
        <summary>⚙️ Background factors</summary>
        <div className="expander-body">
          <div className="grid grid-3">
            {CATEGORICAL_FIELDS.map((field) => (
              <label key={field.key} className="field">
                <span className="field-label">{field.label}</span>
                <select
                  value={form[field.key]}
                  onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                >
                  {CATEGORY_LEVELS[field.key].map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>
      </details>

      <hr className="rule" />

      <button type="button" className="btn" onClick={runPrediction} disabled={status !== "ready"}>
        {status === "loading" ? "Loading model…" : "🔮 Predict My Grade"}
      </button>

      {report && (
        <>
          <hr className="rule" />

          <h2 style={{ fontSize: 22 }}>🎯 Prediction Result</h2>

          <div className="grid grid-2">
            <div className="metric">
              <div className="metric-label">Predicted Score</div>
              <div className="metric-value">{report.analysis.score.toFixed(2)}</div>
            </div>
            <div
              className={`callout ${
                report.analysis.score >= 80
                  ? "success"
                  : report.analysis.score >= 60
                    ? "warning"
                    : "error"
              }`}
              style={{ display: "flex", alignItems: "center", fontSize: 18, fontWeight: 600, margin: 0 }}
            >
              {report.analysis.category}
            </div>
          </div>

          <hr className="rule" />

          <Section
            title="💪 Strengths"
            items={report.analysis.strengths}
            tone="success"
            empty={{ text: "No significant strengths detected.", tone: "info" }}
          />
          <Section
            title="⚠️ Weaknesses"
            items={report.analysis.weaknesses}
            tone="warning"
            empty={{ text: "No major weaknesses detected.", tone: "success" }}
          />
          <Section
            title="💡 Recommendations"
            items={report.analysis.recommendations}
            tone="info"
            empty={{ text: "No recommendations needed.", tone: "success" }}
          />

          <hr className="rule" />

          <h3 style={{ fontSize: 18 }}>🚀 Improvement Plans</h3>
          <div className="tabs" role="tablist">
            {report.plans.map((plan, i) => (
              <button
                key={plan.plan}
                type="button"
                role="tab"
                className="tab"
                aria-selected={activePlan === i}
                onClick={() => setActivePlan(i)}
              >
                {PLAN_ICONS[plan.plan]} {plan.plan}
              </button>
            ))}
          </div>

          <PlanPanel plan={report.plans[activePlan]} />

          <hr className="rule" />

          <h3 style={{ fontSize: 18 }}>📈 Score Improvement Projection</h3>
          <div className="grid grid-3" style={{ marginBottom: 16 }}>
            {report.plans.map((plan) => (
              <div key={plan.plan} className="metric">
                <div className="metric-label">{plan.plan} Gain</div>
                <div className="metric-value" style={{ fontSize: 24 }}>
                  {plan.gain >= 0 ? "+" : ""}
                  {plan.gain}
                </div>
              </div>
            ))}
          </div>

          {projection && (
            <div className="chart-card">
              <div className="chart-scroll">
                <ProjectionChart labels={projection.labels} scores={projection.scores} />
              </div>
              <p className="caption">
                Dashed line marks your current score ({projection.scores[0].toFixed(1)}). Hover any
                point for the exact predicted value.
              </p>
            </div>
          )}

          <hr className="rule" />

          <WhatIfExplorer student={report.student} predict={predictScore} />
        </>
      )}
    </>
  );
}

function NumberField({
  field,
  value,
  onChange,
}: {
  field: { key: NumericField; label: string; min: number; max: number; step: number };
  value: number;
  onChange: (key: NumericField, raw: string) => void;
}) {
  return (
    <label className="field">
      <span className="field-label">{field.label}</span>
      <input
        type="number"
        min={field.min}
        max={field.max}
        step={field.step}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
      />
    </label>
  );
}

function Section({
  title,
  items,
  tone,
  empty,
}: {
  title: string;
  items: string[];
  tone: "success" | "warning" | "info";
  empty: { text: string; tone: "success" | "info" };
}) {
  return (
    <section style={{ marginBottom: 18 }}>
      <h3 style={{ fontSize: 16, marginBottom: 10 }}>{title}</h3>
      {items.length > 0 ? (
        items.map((item) => (
          <div key={item} className={`callout ${tone}`}>
            {item}
          </div>
        ))
      ) : (
        <div className={`callout ${empty.tone}`}>{empty.text}</div>
      )}
    </section>
  );
}

function PlanPanel({ plan }: { plan: Plan }) {
  return (
    <div role="tabpanel">
      <div className="grid grid-3">
        <div className="metric">
          <div className="metric-label">Current Score</div>
          <div className="metric-value" style={{ fontSize: 24 }}>
            {plan.currentScore}
          </div>
        </div>
        <div className="metric">
          <div className="metric-label">Improved Score</div>
          <div className="metric-value" style={{ fontSize: 24 }}>
            {plan.improvedScore}
          </div>
          <div className={`metric-delta${plan.gain < 0 ? " negative" : ""}`}>
            {plan.gain >= 0 ? "▲ +" : "▼ "}
            {plan.gain}
          </div>
        </div>
        <div className="metric">
          <div className="metric-label">Potential Gain</div>
          <div className="metric-value" style={{ fontSize: 24 }}>
            {plan.gain >= 0 ? "+" : ""}
            {plan.gain}
          </div>
        </div>
      </div>

      <h4 style={{ fontSize: 14, marginBottom: 8, marginTop: 18 }}>Suggested Changes</h4>
      {plan.changes.length > 0 ? (
        <ul style={{ margin: 0, paddingLeft: 20, color: "var(--text-1)", fontSize: 14 }}>
          {plan.changes.map((change) => (
            <li key={change} style={{ marginBottom: 4 }}>
              ✅ {change}
            </li>
          ))}
        </ul>
      ) : (
        <div className="callout info">
          This profile is already at or above target for every factor in this plan.
        </div>
      )}
    </div>
  );
}
