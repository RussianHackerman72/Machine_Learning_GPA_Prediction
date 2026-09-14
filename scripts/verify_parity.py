"""
verify_parity.py - proves the TypeScript predictor matches the Python model.

Generates random student profiles, scores them with the real xgboost model, then
scores the identical profiles with the TS tree-walker through node, and reports
the largest disagreement. Any drift here means web/src/lib/ has fallen out of
sync with app/Utils/predictor.py.

    python scripts/verify_parity.py
"""

from __future__ import annotations

import json
import pickle
import subprocess
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"

CATEGORY_LEVELS = {
    "Gender": ["Female", "Male", "Non-Binary"],
    "Part_Time_Job": ["No", "Yes"],
    "Study_Method": ["Hybrid", "Offline", "Online"],
    "Diet_Quality": ["Average", "Good", "Poor"],
    "Internet_Quality": ["Average", "Excellent", "Good", "Poor"],
    "Extracurricular": ["No", "Yes"],
    "Family_Income_Level": ["High", "Low", "Middle"],
}

N_SAMPLES = 2000
TOLERANCE = 1e-5


def random_students(rng: np.random.Generator) -> list[dict]:
    students = []
    for _ in range(N_SAMPLES):
        student = {
            "Age": int(rng.integers(15, 41)),
            "Hours_Studied": float(rng.integers(0, 51)),
            "Attendance": float(rng.integers(0, 101)),
            "Sleep_Hours": float(rng.integers(0, 13)),
            "Stress_Level": float(rng.integers(0, 11)),
            "Screen_Time": float(rng.integers(0, 16)),
            "Previous_GPA": round(float(rng.uniform(0, 4)), 2),
            "Tutoring_Sessions_Per_Week": int(rng.integers(0, 11)),
            "Exam_Anxiety_Score": float(rng.integers(0, 11)),
        }
        for field, levels in CATEGORY_LEVELS.items():
            student[field] = str(rng.choice(levels))
        students.append(student)
    return students


def engineered(df: pd.DataFrame) -> pd.DataFrame:
    df["Study_Efficiency"] = df["Hours_Studied"] / (df["Stress_Level"] + 1)
    df["Sleep_Study_Balance"] = df["Sleep_Hours"] * df["Hours_Studied"]
    df["Anxiety_Attendance"] = df["Exam_Anxiety_Score"] * df["Attendance"]
    df["Academic_Consistency"] = df["Previous_GPA"] / df["Attendance"]
    df["Productivity_Score"] = df["Hours_Studied"] + df["Attendance"] / 10 + df["Sleep_Hours"]
    df["Stress_per_Study_Hour"] = df["Stress_Level"] / (df["Hours_Studied"] + 1)
    return df


def python_predictions(students: list[dict], model) -> np.ndarray:
    """
    Score the batch the way training encoded it: one-hot with the reference level
    dropped. Done over the whole frame (not one row at a time) so every category
    is present and pandas emits the full set of dummy columns.
    """
    df = engineered(pd.DataFrame(students))
    for field, levels in CATEGORY_LEVELS.items():
        df[field] = pd.Categorical(df[field], categories=levels)
    encoded = pd.get_dummies(df, drop_first=True, dtype=int)
    encoded = encoded.reindex(columns=model.get_booster().feature_names, fill_value=0)
    return model.predict(encoded.astype(float))


def node_predictions(students: list[dict]) -> np.ndarray:
    script = """
const fs = require('fs');
const path = require('path');
const here = __dirname;
const students = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { parseBooster, predict } = require(path.join(here, 'dist-parity/xgboost.js'));
const { toFeatureVector } = require(path.join(here, 'dist-parity/features.js'));
const raw = JSON.parse(fs.readFileSync(path.join(here, 'public/data/model.json'), 'utf8'));
const booster = parseBooster(raw);
const out = students.map(s => predict(booster, toFeatureVector(s, booster.featureNames)));
process.stdout.write(JSON.stringify(out));
"""
    payload = WEB / "parity-input.json"
    runner = WEB / "parity-runner.js"
    payload.write_text(json.dumps(students), encoding="utf-8")
    runner.write_text(script, encoding="utf-8")
    try:
        result = subprocess.run(
            ["node", str(runner), str(payload)],
            cwd=WEB, capture_output=True, text=True,
        )
        if result.returncode != 0:
            raise RuntimeError(f"node failed:\n{result.stderr}")
        return np.array(json.loads(result.stdout))
    finally:
        payload.unlink(missing_ok=True)
        runner.unlink(missing_ok=True)


def main() -> int:
    if not (WEB / "dist-parity" / "xgboost.js").exists():
        print("Compile the TS first:  cd web && npx tsc src/lib/xgboost.ts src/lib/features.ts "
              "--outDir dist-parity --module commonjs --target es2020")
        return 1

    with open(ROOT / "models" / "best_xgboost_model.pkl", "rb") as fh:
        model = pickle.load(fh)

    students = random_students(np.random.default_rng(7))
    py = python_predictions(students, model)
    ts = node_predictions(students)

    diff = np.abs(py - ts)
    worst = int(diff.argmax())
    print(f"samples        {len(students)}")
    print(f"max abs diff   {diff.max():.3e}")
    print(f"mean abs diff  {diff.mean():.3e}")
    print(f"worst case     python={py[worst]:.6f}  ts={ts[worst]:.6f}")

    if diff.max() > TOLERANCE:
        print(f"\nFAIL - drift exceeds {TOLERANCE}")
        return 1
    print(f"\nPASS - TypeScript matches Python within {TOLERANCE}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
