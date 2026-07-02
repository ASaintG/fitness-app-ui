"use client"

import { useFitnessStore } from "@/lib/store/fitness-store"
import { buildRecommendations, computeMuscleBalance } from "@/lib/data/calculations"

export function useRecommendations() {
  const workouts = useFitnessStore((s) => s.workouts)
  const weeklyPlan = useFitnessStore((s) => s.weeklyPlan)

  const muscleBalance = computeMuscleBalance(workouts)
  const recommendations = buildRecommendations(muscleBalance, weeklyPlan)

  return { recommendations, muscleBalance }
}
