/** Port of app/Utils/advisor.py — rule-based reading of a student profile. */

import type { Student } from "./features";

export interface Analysis {
  score: number;
  category: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export function getPerformanceCategory(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Very Good";
  if (score >= 70) return "Good";
  if (score >= 60) return "Fair";
  return "Can be Improved further...";
}

function studyEfficiency(s: Student): number {
  return s.Hours_Studied / (s.Stress_Level + 1);
}

export function getStrengths(s: Student): string[] {
  const out: string[] = [];
  if (s.Attendance >= 90) out.push("Excellent Attendance");
  if (s.Previous_GPA >= 3.5) out.push("Strong Academic History");
  if (s.Sleep_Hours >= 7) out.push("Healthy Sleep Habits");
  if (s.Tutoring_Sessions_Per_Week >= 2) out.push("Actively seeks academic support on your own");
  if (studyEfficiency(s) >= 1) out.push("Efficient Study Habits");
  return out;
}

export function getWeaknesses(s: Student): string[] {
  const out: string[] = [];
  if (s.Attendance < 75) out.push("Low Attendance");
  if (s.Stress_Level >= 7) out.push("High Stress Levels");
  if (s.Sleep_Hours < 6) out.push("Unhealthy Sleep Habits");
  if (s.Screen_Time > 6) out.push("Excessive unproductive screen time");
  if (s.Exam_Anxiety_Score >= 7) out.push("High Anxiety regarding Exams");
  if (studyEfficiency(s) < 0.5) out.push("Low Study Efficiency");
  return out;
}

export function getRecommendations(s: Student): string[] {
  const out: string[] = [];
  if (s.Attendance < 75) out.push("You should try to attend more classes when you can");
  if (s.Stress_Level >= 7) out.push("You should practice stress management or reduction techniques");
  if (s.Sleep_Hours < 6) out.push("You should aim for a daily average of 7-8 hours of sleep per night");
  if (s.Screen_Time > 6) out.push("You should reduce your unproductive screen time");
  if (s.Tutoring_Sessions_Per_Week === 0)
    out.push("You should consider attending extra lessons or tutoring sessions");
  if (s.Hours_Studied < 4) out.push("Gradually increase your daily study times");
  return out;
}

export function analyzeStudent(s: Student, predictedScore: number): Analysis {
  return {
    score: predictedScore,
    category: getPerformanceCategory(predictedScore),
    strengths: getStrengths(s),
    weaknesses: getWeaknesses(s),
    recommendations: getRecommendations(s),
  };
}
