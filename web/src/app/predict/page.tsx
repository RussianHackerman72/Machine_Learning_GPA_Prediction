import type { Metadata } from "next";

import { PredictionApp } from "./PredictionApp";

export const metadata: Metadata = {
  title: "Prediction — GradeOwl",
};

export default function PredictPage() {
  return <PredictionApp />;
}
