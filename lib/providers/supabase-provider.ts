import type { AppState, DailyMetrics, Meal, User, WeightEntry, WorkoutSession } from "@/lib/types/fitness"
import type { FitnessDataProvider } from "@/lib/providers/types"

const NOT_IMPLEMENTED = "Not implemented — see docs/BACKEND.md"

function stub<T>(): Promise<T> {
  return Promise.reject(new Error(NOT_IMPLEMENTED))
}

export function createSupabaseProvider(): FitnessDataProvider {
  return {
    getUser: () => stub<User>(),
    updateUser: () => stub<void>(),
    getMeals: () => stub<Meal[]>(),
    addMeal: () => stub<Meal>(),
    deleteMeal: () => stub<void>(),
    getWorkouts: () => stub<WorkoutSession[]>(),
    saveWorkout: () => stub<void>(),
    getWeightHistory: () => stub<WeightEntry[]>(),
    addWeightEntry: () => stub<WeightEntry>(),
    getDailyMetrics: () => stub<DailyMetrics>(),
    updateDailyMetrics: () => stub<void>(),
    exportAll: () => stub<AppState>(),
    importAll: () => stub<void>(),
  }
}
