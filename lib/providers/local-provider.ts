import type { AppState, DailyMetrics, Meal, User, WeightEntry, WorkoutSession } from "@/lib/types/fitness"
import type { FitnessDataProvider } from "@/lib/providers/types"
import { useFitnessStore } from "@/lib/store/fitness-store"
import { getTodayDateString } from "@/lib/data/calculations"

export function createLocalProvider(): FitnessDataProvider {
  const store = useFitnessStore.getState

  return {
    async getUser() {
      return store().user
    },

    async updateUser(data) {
      store().setUser(data)
    },

    async getMeals(date) {
      const meals = store().meals
      if (!date) return meals
      return meals.filter((m) => m.date === date)
    },

    async addMeal(meal) {
      store().addMeal(meal)
      const added = store().meals[store().meals.length - 1]
      return added
    },

    async deleteMeal(id) {
      store().removeMeal(id)
    },

    async getWorkouts() {
      return store().workouts
    },

    async saveWorkout(session) {
      useFitnessStore.setState((s) => ({
        workouts: [session, ...s.workouts],
      }))
    },

    async getWeightHistory() {
      return store().weightEntries
    },

    async addWeightEntry(entry) {
      store().addWeight(entry.weight, entry.date)
      const added = store().weightEntries.find((e) => e.date === entry.date)!
      return added
    },

    async getDailyMetrics(date) {
      const found = store().dailyMetrics.find((m) => m.date === date)
      return found ?? { date, water: 0, steps: 0, activeMinutes: 0 }
    },

    async updateDailyMetrics(date, data) {
      if (date === getTodayDateString()) {
        store().updateDailyMetrics(data)
      } else {
        useFitnessStore.setState((s) => ({
          dailyMetrics: s.dailyMetrics.map((m) =>
            m.date === date ? { ...m, ...data } : m,
          ),
        }))
      }
    },

    async exportAll() {
      return store().exportState()
    },

    async importAll(state) {
      store().importState(state)
    },
  }
}
