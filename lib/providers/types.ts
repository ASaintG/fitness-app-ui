import type { AppState, DailyMetrics, Meal, User, WeightEntry, WorkoutSession } from "@/lib/types/fitness"

export interface FitnessDataProvider {
  getUser(): Promise<User>
  updateUser(data: Partial<User>): Promise<void>

  getMeals(date?: string): Promise<Meal[]>
  addMeal(meal: Omit<Meal, "id">): Promise<Meal>
  deleteMeal(id: string): Promise<void>

  getWorkouts(): Promise<WorkoutSession[]>
  saveWorkout(session: WorkoutSession): Promise<void>

  getWeightHistory(): Promise<WeightEntry[]>
  addWeightEntry(entry: Omit<WeightEntry, "id">): Promise<WeightEntry>

  getDailyMetrics(date: string): Promise<DailyMetrics>
  updateDailyMetrics(date: string, data: Partial<DailyMetrics>): Promise<void>

  exportAll(): Promise<AppState>
  importAll(state: Partial<AppState>): Promise<void>
}
