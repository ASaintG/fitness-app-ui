"use client"

import { useFitnessStore } from "@/lib/store/fitness-store"
import { getDailyMetricsForDate, getTodayDateString } from "@/lib/data/calculations"

export function useDailyMetrics(date = getTodayDateString()) {
  const allMetrics = useFitnessStore((s) => s.dailyMetrics)
  const user = useFitnessStore((s) => s.user)
  const updateDailyMetrics = useFitnessStore((s) => s.updateDailyMetrics)

  const metrics = getDailyMetricsForDate(allMetrics, date)

  const todayGoals = {
    water: { current: metrics.water, target: user.waterTarget },
    steps: { current: metrics.steps, target: user.stepsTarget },
    activeMinutes: { current: metrics.activeMinutes, target: user.activeMinutesTarget },
  }

  const incrementWater = (liters = 0.25) =>
    updateDailyMetrics({ water: Math.round((metrics.water + liters) * 10) / 10 })

  const incrementSteps = (steps = 1000) =>
    updateDailyMetrics({ steps: metrics.steps + steps })

  const incrementActiveMinutes = (minutes = 10) =>
    updateDailyMetrics({ activeMinutes: metrics.activeMinutes + minutes })

  return {
    metrics,
    todayGoals,
    updateDailyMetrics,
    incrementWater,
    incrementSteps,
    incrementActiveMinutes,
  }
}
