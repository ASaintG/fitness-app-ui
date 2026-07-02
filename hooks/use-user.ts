"use client"

import { useFitnessStore } from "@/lib/store/fitness-store"
import {
  buildDailyTips,
  computeCalorieTarget,
  computeMacroTargets,
  computeStreak,
} from "@/lib/data/calculations"

export function useUser() {
  const user = useFitnessStore((s) => s.user)
  const setUser = useFitnessStore((s) => s.setUser)
  const setGoal = useFitnessStore((s) => s.setGoal)
  const onboardingComplete = useFitnessStore((s) => s.onboardingComplete)
  const completeOnboarding = useFitnessStore((s) => s.completeOnboarding)

  return { user, setUser, setGoal, onboardingComplete, completeOnboarding }
}

export function useUserTargets() {
  const user = useFitnessStore((s) => s.user)
  const calorieTarget = user.calorieTarget || computeCalorieTarget(user)
  const macros = computeMacroTargets({ ...user, calorieTarget })

  return {
    calorieTarget,
    proteinTarget: user.proteinTarget || macros.protein,
    carbsTarget: user.carbsTarget || macros.carbs,
    fatTarget: user.fatTarget || macros.fat,
    waterTarget: user.waterTarget,
    stepsTarget: user.stepsTarget,
    activeMinutesTarget: user.activeMinutesTarget,
  }
}

export function useStreak() {
  const workouts = useFitnessStore((s) => s.workouts)
  return computeStreak(workouts)
}

export function useTips() {
  const user = useFitnessStore((s) => s.user)
  const meals = useFitnessStore((s) => s.meals)
  const dailyMetrics = useFitnessStore((s) => s.dailyMetrics)
  const today = new Date().toISOString().slice(0, 10)
  const todayMeals = meals.filter((m) => m.date === today)
  const todayMetrics = dailyMetrics.find((m) => m.date === today) ?? {
    date: today,
    water: 0,
    steps: 0,
    activeMinutes: 0,
  }

  return buildDailyTips(user, todayMeals, todayMetrics)
}
