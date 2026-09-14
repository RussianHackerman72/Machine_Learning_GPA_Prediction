"""
export_web_data.py - build-time bridge between the Python model and the web app.

Runs once, offline. Writes JSON into web/public/data/:

  model.json     the trained XGBoost booster dumped via save_model(). The web app
                 walks these trees in TypeScript, so nothing Python-shaped has to
                 exist at request time.
  eda.json       every statistic the EDA dashboard draws, precomputed here with
                 pandas/numpy/scipy so the 8000-row training CSV never ships to
                 the browser.
  features.json  the feature-order contract between Python training and TS inference.

Re-run after retraining:  python scripts/export_web_data.py
"""

from __future__ import annotations

import json
import pickle
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.stats import gaussian_kde

ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT / "models" / "best_xgboost_model.pkl"
DATASET_PATH = ROOT / "data" / "student_performance_finalscore.csv"
OUT_DIR = ROOT / "web" / "public" / "data"

# Mirrors Utils/eda_dashboard.py so the dashboard keeps the same column set.
NUMERIC_FEATURES = [
    "Hours_Studied", "Sleep_Hours", "Stress_Level", "Screen_Time", "Attendance",
    "Previous_GPA", "Tutoring_Sessions_Per_Week", "Exam_Anxiety_Score", "Age",
]
CATEGORICAL_FEATURES = [
    "Gender", "Part_Time_Job", "Study_Method", "Diet_Quality",
    "Internet_Quality", "Extracurricular", "Family_Income_Level",
]
SCATTER_PRIORITY = [
    "Hours_Studied", "Attendance", "Previous_GPA",
    "Sleep_Hours", "Stress_Level", "Screen_Time",
]
TARGET_CANDIDATES = ["Exam_Score", "Final_Score", "Score", "exam_score", "final_score", "score"]

# Scatter panels look identical well below the full 8000 rows, and sampling keeps
# eda.json small enough to stay a plain static asset.
SCATTER_SAMPLE = 1500
BAND_BINS = [0, 60, 70, 80, 90, 101]
BAND_LABELS = [
    "<60 (Poor)", "60-70 (Fair)", "70-80 (Good)",
    "80-90 (Very Good)", "90-100 (Excellent)",
]


def f(x) -> float:
    return round(float(x), 4)


def detect_target(df: pd.DataFrame) -> str:
    for col in TARGET_CANDIDATES:
        if col in df.columns:
            return col
    return df.select_dtypes(include="number").columns.tolist()[-1]


def histogram(values: np.ndarray, bins: int) -> dict:
    counts, edges = np.histogram(values, bins=bins)
    return {
        "counts": [int(c) for c in counts],
        "edges": [f(e) for e in edges],
        "centers": [f((edges[i] + edges[i + 1]) / 2) for i in range(len(counts))],
    }


def box_stats(values: np.ndarray) -> dict:
    """Matplotlib's boxplot convention: 1.5*IQR whiskers, anything past them a flier."""
    v = np.asarray(values, dtype=float)
    v = v[~np.isnan(v)]
    q1, med, q3 = np.percentile(v, [25, 50, 75])
    iqr = q3 - q1
    lo_fence, hi_fence = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    inside = v[(v >= lo_fence) & (v <= hi_fence)]
    outliers = v[(v < lo_fence) | (v > hi_fence)]
    # Cap the flier list: hundreds of overlapping dots add bytes, not meaning.
    if len(outliers) > 60:
        outliers = np.random.default_rng(0).choice(outliers, 60, replace=False)
    return {
        "min": f(v.min()), "max": f(v.max()),
        "q1": f(q1), "median": f(med), "q3": f(q3),
        "whiskerLow": f(inside.min() if len(inside) else q1),
        "whiskerHigh": f(inside.max() if len(inside) else q3),
        "outliers": sorted(f(o) for o in outliers),
        "n": int(len(v)),
    }


def build_eda(df: pd.DataFrame, target: str, model) -> dict:
    scores = df[target].dropna().to_numpy()
    numeric_cols = [c for c in NUMERIC_FEATURES if c in df.columns]

    summary = {
        "nRows": int(len(df)),
        "nCols": int(len(df.columns)),
        "nNumeric": int(len(df.select_dtypes(include="number").columns)),
        "nMissing": int(df.isnull().sum().sum()),
        "targetMean": f(df[target].mean()),
        "targetStd": f(df[target].std()),
        "targetMin": f(df[target].min()),
        "targetMax": f(df[target].max()),
    }

    kde_x = np.linspace(scores.min(), scores.max(), 160)
    kde_y = gaussian_kde(scores)(kde_x)
    target_dist = {
        "hist": histogram(scores, 30),
        "kde": [{"x": f(x), "y": round(float(y), 6)} for x, y in zip(kde_x, kde_y)],
        "box": box_stats(scores),
    }

    bands_series = pd.cut(df[target], bins=BAND_BINS, labels=BAND_LABELS, right=False)
    band_counts = bands_series.value_counts().reindex(BAND_LABELS, fill_value=0)
    bands = [
        {"label": label, "count": int(count), "pct": round(float(count) / len(df) * 100, 1)}
        for label, count in band_counts.items()
    ]

    preview = {
        "columns": list(df.columns),
        "rows": json.loads(df.head(50).to_json(orient="values")),
    }
    desc = df[numeric_cols + [target]].describe().T.round(3)
    describe = {
        "columns": ["count", "mean", "std", "min", "25%", "50%", "75%", "max"],
        "rows": [{"name": idx, "values": [f(v) for v in row]} for idx, row in desc.iterrows()],
    }

    numeric_dist = [
        {"name": col, "hist": histogram(df[col].dropna().to_numpy(), 25)}
        for col in numeric_cols
    ]

    corr_cols = numeric_cols + [target]
    corr = df[corr_cols].corr()
    correlation = {
        "columns": corr_cols,
        "matrix": [[f(v) for v in corr.loc[r].to_list()] for r in corr_cols],
    }

    other_numeric = [c for c in df.select_dtypes(include="number").columns if c != target]
    corr_with = df[other_numeric].corrwith(df[target]).abs().nlargest(9)
    feature_target_corr = [{"name": k, "value": f(v)} for k, v in corr_with.items()]

    rng = np.random.default_rng(42)
    idx = rng.choice(len(df), min(SCATTER_SAMPLE, len(df)), replace=False)
    scatter = []
    for col in [c for c in SCATTER_PRIORITY if c in df.columns]:
        x_all, y_all = df[col].to_numpy(float), df[target].to_numpy(float)
        valid = ~np.isnan(x_all) & ~np.isnan(y_all)
        slope, intercept = np.polyfit(x_all[valid], y_all[valid], 1)
        sample = [i for i in idx if valid[i]]
        scatter.append({
            "name": col,
            "points": [{"x": f(x_all[i]), "y": f(y_all[i])} for i in sample],
            "fit": {
                "slope": f(slope), "intercept": f(intercept),
                "xMin": f(x_all[valid].min()), "xMax": f(x_all[valid].max()),
            },
        })

    categorical = []
    for col in [c for c in CATEGORICAL_FEATURES if c in df.columns][:6]:
        groups = sorted(df[col].dropna().unique())
        categorical.append({
            "name": col,
            "groups": [
                {"label": str(g), **box_stats(df.loc[df[col] == g, target].dropna().to_numpy())}
                for g in groups
            ],
        })

    # The booster's own feature_names are the authoritative labels: the 16-name
    # model_features.pkl predates the engineered features and no longer lines up
    # with the 28 importances the model actually reports.
    booster_names = model.get_booster().feature_names
    importances = pd.Series(model.feature_importances_, index=booster_names).nlargest(15)
    feature_importance = [{"name": k, "value": round(float(v), 6)} for k, v in importances.items()]

    miss = df.isnull().sum()
    miss = miss[miss > 0].sort_values(ascending=False)
    missing = [
        {"name": k, "count": int(v), "pct": round(float(v) / len(df) * 100, 2)}
        for k, v in miss.items()
    ]

    return {
        "target": target,
        "summary": summary,
        "targetDistribution": target_dist,
        "bands": bands,
        "preview": preview,
        "describe": describe,
        "numericDistributions": numeric_dist,
        "correlation": correlation,
        "featureTargetCorrelation": feature_target_corr,
        "scatter": scatter,
        "categorical": categorical,
        "featureImportance": feature_importance,
        "missing": missing,
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(MODEL_PATH, "rb") as fh:
        model = pickle.load(fh)

    model_out = OUT_DIR / "model.json"
    model.get_booster().save_model(str(model_out))
    print("model.json     {:8.1f} KB".format(model_out.stat().st_size / 1024))

    df = pd.read_csv(DATASET_PATH)
    target = detect_target(df)
    eda = build_eda(df, target, model)

    eda_out = OUT_DIR / "eda.json"
    eda_out.write_text(json.dumps(eda, separators=(",", ":")), encoding="utf-8")
    print("eda.json       {:8.1f} KB  (target: {})".format(eda_out.stat().st_size / 1024, target))

    learner = json.loads(model_out.read_text())["learner"]
    contract = OUT_DIR / "features.json"
    contract.write_text(json.dumps({
        "featureNames": model.get_booster().feature_names,
        "baseScore": float(learner["learner_model_param"]["base_score"].strip("[]")),
        "objective": learner["objective"]["name"],
        "nTrees": len(learner["gradient_booster"]["model"]["trees"]),
    }, indent=2), encoding="utf-8")
    print("features.json  {:8.1f} KB".format(contract.stat().st_size / 1024))


if __name__ == "__main__":
    main()
