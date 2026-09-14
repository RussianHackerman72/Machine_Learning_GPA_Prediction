import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology — GradeOwl",
};

const STAGES = [
  {
    n: "1",
    title: "Data Collection",
    body: ["Student academic & behavioural dataset (8,000 records, 18 columns)"],
  },
  {
    n: "2",
    title: "Preprocessing",
    body: [
      "Handling missing values",
      "Feature selection",
      "One-hot encoding of categorical columns, reference level dropped",
    ],
  },
  {
    n: "3",
    title: "Feature Engineering",
    body: [
      "Study_Efficiency = Hours_Studied / (Stress_Level + 1)",
      "Sleep_Study_Balance = Sleep_Hours × Hours_Studied",
      "Anxiety_Attendance = Exam_Anxiety_Score × Attendance",
      "Academic_Consistency = Previous_GPA / Attendance",
      "Productivity_Score = Hours_Studied + Attendance/10 + Sleep_Hours",
      "Stress_per_Study_Hour = Stress_Level / (Hours_Studied + 1)",
    ],
  },
  {
    n: "4",
    title: "Model Training",
    body: ["XGBoost Regressor (best performance) — 200 trees, reg:squarederror", "Random Forest (comparison model)"],
  },
  {
    n: "5",
    title: "Evaluation",
    body: ["MAE, RMSE metrics", "Model selection based on accuracy"],
  },
  {
    n: "6",
    title: "Deployment",
    body: [
      "Trained booster exported to JSON at build time",
      "Inference reimplemented in TypeScript and verified bit-exact against the Python model",
      "Static site — the model runs in your browser, no prediction server involved",
    ],
  },
];

export default function MethodologyPage() {
  return (
    <>
      <h1 style={{ fontSize: 28, marginBottom: 6 }}>📘 Machine Learning Pipeline</h1>
      <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>
        How a set of study habits becomes a predicted exam score.
      </p>

      <div className="stack">
        {STAGES.map((stage) => (
          <div key={stage.n} className="card" style={{ padding: 18 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <span
                className="icon-tile"
                style={{
                  background: "rgba(33,150,243,0.2)",
                  color: "var(--sky)",
                  fontSize: 15,
                  fontWeight: 700,
                  width: 30,
                  height: 30,
                }}
              >
                {stage.n}
              </span>
              <h2 style={{ fontSize: 16, margin: 0 }}>{stage.title}</h2>
            </div>
            <ul style={{ margin: 0, paddingLeft: 22, color: "var(--text-2)", fontSize: 13 }}>
              {stage.body.map((line) => (
                <li key={line} style={{ marginBottom: 4 }}>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <hr className="rule" />

      <div className="callout info">
        <b>Note on the prediction target.</b> The model estimates a final exam score on a 0–100
        scale from behavioural and academic inputs. It describes patterns in the training data — it
        is not a guarantee of any individual result.
      </div>
    </>
  );
}
