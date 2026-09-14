/**
 * Shape of public/data/eda.json, written by scripts/export_web_data.py.
 * Everything here is precomputed at build time from the training CSV.
 */

import type { BoxStats } from "@/components/charts/BoxPlot";
import type { HistogramData, KdePoint } from "@/components/charts/Histogram";
import type { ScatterPanel } from "@/components/charts/ScatterPlot";

export interface EdaSummary {
  nRows: number;
  nCols: number;
  nNumeric: number;
  nMissing: number;
  targetMean: number;
  targetStd: number;
  targetMin: number;
  targetMax: number;
}

export interface EdaData {
  target: string;
  summary: EdaSummary;
  targetDistribution: { hist: HistogramData; kde: KdePoint[]; box: BoxStats };
  bands: { label: string; count: number; pct: number }[];
  preview: { columns: string[]; rows: (string | number | null)[][] };
  describe: { columns: string[]; rows: { name: string; values: number[] }[] };
  numericDistributions: { name: string; hist: HistogramData }[];
  correlation: { columns: string[]; matrix: number[][] };
  featureTargetCorrelation: { name: string; value: number }[];
  scatter: ScatterPanel[];
  categorical: { name: string; groups: (BoxStats & { label: string })[] }[];
  featureImportance: { name: string; value: number }[];
  missing: { name: string; count: number; pct: number }[];
}
