"use client";

/**
 * Loads the booster once per page visit and hands back a ready-to-call
 * predictor. The 380KB model.json is fetched from /data/ rather than imported,
 * so it stays out of the JS bundle and the page paints before it arrives.
 */

import { useCallback, useEffect, useState } from "react";

import { toFeatureVector, type Student } from "./features";
import { parseBooster, predict, type Booster } from "./xgboost";

export type ModelStatus = "loading" | "ready" | "error";

export interface UseModel {
  status: ModelStatus;
  error: string | null;
  /** Score a profile. Throws if called before the model is ready. */
  predictScore: (student: Student) => number;
}

export function useModel(): UseModel {
  const [booster, setBooster] = useState<Booster | null>(null);
  const [status, setStatus] = useState<ModelStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch("/data/model.json");
        if (!response.ok) throw new Error(`model.json returned ${response.status}`);
        const parsed = parseBooster(await response.json());
        if (cancelled) return;
        setBooster(parsed);
        setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : String(err));
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const predictScore = useCallback(
    (student: Student) => {
      if (!booster) throw new Error("Model is not loaded yet");
      return predict(booster, toFeatureVector(student, booster.featureNames));
    },
    [booster],
  );

  return { status, error, predictScore };
}
