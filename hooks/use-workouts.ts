"use client"

import { useFitnessStore } from "@/lib/store/fitness-store"
import { computeMuscleBalance } from "@/lib/data/calculations"
import { getWorkoutForPlannerDay } from "@/lib/data/workouts"
import { formatWorkoutDate } from "@/lib/store/fitness-store"
import type { PlannerDay } from "@/lib/types/fitness"

export function useWorkouts() {
  const workouts = useFitnessStore((s) => s.workouts)
  const weeklyPlan = useFitnessStore((s) => s.weeklyPlan)
  const activeWorkout = useFitnessStore((s) => s.activeWorkout)
  const startWorkout = useFitnessStore((s) => s.startWorkout)
  const finishWorkout = useFitnessStore((s) => s.finishWorkout)
  const cancelWorkout = useFitnessStore((s) => s.cancelWorkout)
  const logSet = useFitnessStore((s) => s.logSet)
  const toggleSetComplete = useFitnessStore((s) => s.toggleSetComplete)
  const addSet = useFitnessStore((s) => s.addSet)
  const removeSet = useFitnessStore((s) => s.removeSet)
  const addExercise = useFitnessStore((s) => s.addExercise)
  const removeExercise = useFitnessStore((s) => s.removeExercise)

  const muscleBalance = computeMuscleBalance(workouts)

  const history = workouts.map((w) => ({
    ...w,
    date: formatWorkoutDate(w.completedAt.slice(0, 10)),
  }))

  const todaysPlan = weeklyPlan.find((d) => d.status === "today")
  const completedCount = weeklyPlan.filter((d) => d.status === "done").length

  function resolveWorkoutForDay(day: PlannerDay) {
    return getWorkoutForPlannerDay(day, workouts)
  }

  return {
    workouts: history,
    weeklyPlan,
    muscleBalance,
    activeWorkout,
    todaysPlan,
    completedCount,
    startWorkout,
    finishWorkout,
    cancelWorkout,
    logSet,
    toggleSetComplete,
    addSet,
    removeSet,
    addExercise,
    removeExercise,
    resolveWorkoutForDay,
  }
}
