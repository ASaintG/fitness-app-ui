"use client"

import { useFitnessStore } from "@/lib/store/fitness-store"
import { computeMuscleBalance } from "@/lib/data/calculations"
import { formatWorkoutDate } from "@/lib/store/fitness-store"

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

  const muscleBalance = computeMuscleBalance(workouts)

  const history = workouts.map((w) => ({
    ...w,
    date: formatWorkoutDate(w.completedAt.slice(0, 10)),
  }))

  const todaysPlan = weeklyPlan.find((d) => d.status === "today")
  const completedCount = weeklyPlan.filter((d) => d.status === "done").length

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
  }
}
