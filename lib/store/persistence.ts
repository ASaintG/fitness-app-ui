import type { AppState } from "@/lib/types/fitness"

export const PERSISTENCE_KEY = "pulse-fitness-state"

export type PersistedState = Pick<
  AppState,
  "user" | "meals" | "workouts" | "weightEntries" | "weeklyPlan" | "dailyMetrics" | "onboardingComplete"
>
