"use client"

import { useFitnessStore } from "@/lib/store/fitness-store"
import {
  computeBMI,
  computeWeeklyEnergy,
  estimateBodyFat,
  estimateMuscleMass,
  formatWeightTrend,
  getDailyMetricsForDate,
  getTodayDateString,
} from "@/lib/data/calculations"

export function useProgress() {
  const user = useFitnessStore((s) => s.user)
  const weightEntries = useFitnessStore((s) => s.weightEntries)
  const meals = useFitnessStore((s) => s.meals)
  const workouts = useFitnessStore((s) => s.workouts)
  const dailyMetrics = useFitnessStore((s) => s.dailyMetrics)
  const addWeight = useFitnessStore((s) => s.addWeight)
  const setGoal = useFitnessStore((s) => s.setGoal)

  const todayMetrics = getDailyMetricsForDate(dailyMetrics, getTodayDateString())

  const weightTrend = formatWeightTrend(weightEntries)
  const latestWeight = weightEntries.length
    ? [...weightEntries].sort((a, b) => b.date.localeCompare(a.date))[0].weight
    : user.weight

  const bmi = computeBMI(latestWeight, user.height)
  const bodyFat = estimateBodyFat(bmi)
  const muscleMass = estimateMuscleMass(latestWeight, bodyFat)

  const bodyComposition = {
    weight: latestWeight,
    height: user.height,
    bodyFat,
    muscleMass,
    bmi,
    hydration: Math.min(100, Math.round((todayMetrics.water / user.waterTarget) * 100)),
  }

  const weeklyEnergy = computeWeeklyEnergy(meals, workouts)

  const weightGain =
    weightTrend.length >= 2
      ? (weightTrend[weightTrend.length - 1].value - weightTrend[0].value).toFixed(1)
      : "0.0"

  return {
    user,
    goal: user.goal,
    setGoal,
    weightTrend,
    bodyComposition,
    weeklyEnergy,
    weightGain,
    addWeight,
    hasWeightData: weightEntries.length > 0,
  }
}

export function useTodayCalories() {
  const meals = useFitnessStore((s) => s.meals)
  const user = useFitnessStore((s) => s.user)
  const todayMeals = meals.filter((m) => m.date === getTodayDateString())
  const current = todayMeals.reduce((s, m) => s + m.calories, 0)
  return { current, target: user.calorieTarget }
}
