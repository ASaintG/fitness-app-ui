import { create } from "zustand"
import { persist } from "zustand/middleware"
import type {
  ActiveExercise,
  AppState,
  DailyMetrics,
  FitnessGoal,
  Meal,
  TemplateExercise,
  User,
  WorkoutSession,
} from "@/lib/types/fitness"
import {
  buildUserTargets,
  computeWorkoutVolume,
  formatDisplayDate,
  getTodayDateString,
} from "@/lib/data/calculations"
import { getSeedState, getWeeklyPlan } from "@/lib/data/seed"
import { migrateWorkoutSession } from "@/lib/data/workouts"
import { PERSISTENCE_KEY, type PersistedState } from "@/lib/store/persistence"

type FitnessActions = {
  setUser: (user: Partial<User>) => void
  completeOnboarding: (name: string, weight: number, height: number, goal: FitnessGoal) => void
  addMeal: (meal: Omit<Meal, "id" | "date">) => void
  removeMeal: (id: string) => void
  startWorkout: (title: string, focus: string, exercises: ActiveExercise[]) => void
  logSet: (exerciseIndex: number, setIndex: number, weight: number, reps: number) => void
  toggleSetComplete: (exerciseIndex: number, setIndex: number) => void
  addSet: (exerciseIndex: number) => void
  removeSet: (exerciseIndex: number, setIndex: number) => void
  addExercise: (exercise: { name: string; muscle: string; sets?: number; reps?: number }) => void
  removeExercise: (exerciseIndex: number) => void
  finishWorkout: () => WorkoutSession | null
  cancelWorkout: () => void
  addWeight: (weight: number, date?: string) => void
  updateDailyMetrics: (patch: Partial<Omit<DailyMetrics, "date">>) => void
  completePlannerDay: (day: string) => void
  setGoal: (goal: FitnessGoal) => void
  resetToSeed: () => void
  importState: (state: Partial<AppState>) => void
  exportState: () => AppState
}

export type FitnessStore = AppState & FitnessActions

function createInitialState(): AppState {
  return getSeedState()
}

function migratePersistedState(state: PersistedState): PersistedState {
  return {
    ...state,
    workouts: state.workouts.map((w) =>
      migrateWorkoutSession(w as WorkoutSession & { exercises: Parameters<typeof migrateWorkoutSession>[0]["exercises"] }),
    ),
  }
}

export const useFitnessStore = create<FitnessStore>()(
  persist<FitnessStore, [], [], PersistedState>(
    (set, get) => ({
      ...createInitialState(),

      setUser: (patch) =>
        set((state) => ({
          user: {
            ...state.user,
            ...patch,
            initials: patch.name
              ? patch.name
                  .split(" ")
                  .map((p) => p[0]?.toUpperCase())
                  .join("")
                  .slice(0, 2)
              : state.user.initials,
          },
        })),

      completeOnboarding: (name, weight, height, goal) => {
        const user = buildUserTargets(name, weight, height, goal)
        set({
          user,
          onboardingComplete: true,
          meals: [],
          workouts: [],
          weightEntries: [{ id: crypto.randomUUID(), weight, date: getTodayDateString() }],
          weeklyPlan: getWeeklyPlan().map((d) => ({
            ...d,
            status: d.status === "done" ? "upcoming" : d.status,
            workoutId: undefined,
          })),
          dailyMetrics: [{ date: getTodayDateString(), water: 0, steps: 0, activeMinutes: 0 }],
        })
      },

      addMeal: (meal) =>
        set((state) => ({
          meals: [
            ...state.meals,
            {
              ...meal,
              id: crypto.randomUUID(),
              date: getTodayDateString(),
            },
          ],
        })),

      removeMeal: (id) =>
        set((state) => ({
          meals: state.meals.filter((m) => m.id !== id),
        })),

      startWorkout: (title, focus, exercises) =>
        set({
          activeWorkout: {
            title,
            focus,
            startedAt: new Date().toISOString(),
            exercises,
          },
        }),

      logSet: (exerciseIndex, setIndex, weight, reps) =>
        set((state) => {
          if (!state.activeWorkout) return state
          const exercises = state.activeWorkout.exercises.map((ex, i) => {
            if (i !== exerciseIndex) return ex
            const sets = ex.sets.map((s, j) =>
              j === setIndex ? { ...s, weight, reps, completed: true } : s,
            )
            return { ...ex, sets }
          })
          return { activeWorkout: { ...state.activeWorkout, exercises } }
        }),

      toggleSetComplete: (exerciseIndex, setIndex) =>
        set((state) => {
          if (!state.activeWorkout) return state
          const exercises = state.activeWorkout.exercises.map((ex, i) => {
            if (i !== exerciseIndex) return ex
            const sets = ex.sets.map((s, j) =>
              j === setIndex ? { ...s, completed: !s.completed } : s,
            )
            return { ...ex, sets }
          })
          return { activeWorkout: { ...state.activeWorkout, exercises } }
        }),

      addSet: (exerciseIndex) =>
        set((state) => {
          if (!state.activeWorkout) return state
          const exercises = state.activeWorkout.exercises.map((ex, i) => {
            if (i !== exerciseIndex) return ex
            const lastSet = ex.sets[ex.sets.length - 1]
            return {
              ...ex,
              sets: [
                ...ex.sets,
                {
                  weight: lastSet?.weight ?? 0,
                  reps: lastSet?.reps ?? ex.targetReps,
                  completed: false,
                },
              ],
            }
          })
          return { activeWorkout: { ...state.activeWorkout, exercises } }
        }),

      removeSet: (exerciseIndex, setIndex) =>
        set((state) => {
          if (!state.activeWorkout) return state
          const exercises = state.activeWorkout.exercises.map((ex, i) => {
            if (i !== exerciseIndex) return ex
            if (ex.sets.length <= 1) return ex
            return { ...ex, sets: ex.sets.filter((_, j) => j !== setIndex) }
          })
          return { activeWorkout: { ...state.activeWorkout, exercises } }
        }),

      addExercise: ({ name, muscle, sets = 3, reps = 10 }) =>
        set((state) => {
          if (!state.activeWorkout) return state
          const newExercise: ActiveExercise = {
            name,
            muscle,
            targetSets: sets,
            targetReps: reps,
            sets: Array.from({ length: sets }, () => ({
              weight: 0,
              reps,
              completed: false,
            })),
          }
          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: [...state.activeWorkout.exercises, newExercise],
            },
          }
        }),

      removeExercise: (exerciseIndex) =>
        set((state) => {
          if (!state.activeWorkout) return state
          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: state.activeWorkout.exercises.filter((_, i) => i !== exerciseIndex),
            },
          }
        }),

      finishWorkout: () => {
        const state = get()
        if (!state.activeWorkout) return null

        const started = new Date(state.activeWorkout.startedAt)
        const duration = Math.max(1, Math.round((Date.now() - started.getTime()) / 60000))
        const volume = computeWorkoutVolume(state.activeWorkout.exercises)
        const completedAt = new Date().toISOString()
        const dateStr = completedAt.slice(0, 10)

        const session: WorkoutSession = {
          id: crypto.randomUUID(),
          title: state.activeWorkout.title,
          focus: state.activeWorkout.focus,
          date: dateStr,
          completedAt,
          duration,
          volume,
          exercises: state.activeWorkout.exercises.map((ex) => ({
            name: ex.name,
            muscle: ex.muscle,
            setLogs: ex.sets
              .filter((s) => s.completed)
              .map((s) => ({ weight: s.weight, reps: s.reps })),
          })),
        }

        const todayDay = new Date().toLocaleDateString("en-US", { weekday: "long" })

        set((s) => {
          const todayMetrics = s.dailyMetrics.find((m) => m.date === dateStr)
          const updatedMetrics = todayMetrics
            ? s.dailyMetrics.map((m) =>
                m.date === dateStr ? { ...m, activeMinutes: m.activeMinutes + duration } : m,
              )
            : [...s.dailyMetrics, { date: dateStr, water: 0, steps: 0, activeMinutes: duration }]

          return {
            workouts: [session, ...s.workouts],
            activeWorkout: null,
            weeklyPlan: s.weeklyPlan.map((d) =>
              d.day === todayDay ? { ...d, status: "done" as const, workoutId: session.id } : d,
            ),
            dailyMetrics: updatedMetrics,
          }
        })

        return session
      },

      cancelWorkout: () => set({ activeWorkout: null }),

      addWeight: (weight, date = getTodayDateString()) =>
        set((state) => {
          const existing = state.weightEntries.find((e) => e.date === date)
          const entries = existing
            ? state.weightEntries.map((e) => (e.date === date ? { ...e, weight } : e))
            : [...state.weightEntries, { id: crypto.randomUUID(), weight, date }]

          return {
            weightEntries: entries,
            user: { ...state.user, weight },
          }
        }),

      updateDailyMetrics: (patch) =>
        set((state) => {
          const today = getTodayDateString()
          const existing = state.dailyMetrics.find((m) => m.date === today)
          if (existing) {
            return {
              dailyMetrics: state.dailyMetrics.map((m) =>
                m.date === today ? { ...m, ...patch } : m,
              ),
            }
          }
          return {
            dailyMetrics: [
              ...state.dailyMetrics,
              { date: today, water: 0, steps: 0, activeMinutes: 0, ...patch },
            ],
          }
        }),

      completePlannerDay: (day) =>
        set((state) => ({
          weeklyPlan: state.weeklyPlan.map((d) =>
            d.day === day ? { ...d, status: "done" as const } : d,
          ),
        })),

      setGoal: (goal) =>
        set((state) => {
          const user = buildUserTargets(state.user.name, state.user.weight, state.user.height, goal)
          return { user: { ...user, name: state.user.name, initials: state.user.initials } }
        }),

      resetToSeed: () => set(createInitialState()),

      importState: (partial) =>
        set((state) => ({
          ...state,
          ...partial,
          user: partial.user ? { ...state.user, ...partial.user } : state.user,
          workouts: partial.workouts
            ? partial.workouts.map((w) =>
                migrateWorkoutSession(
                  w as WorkoutSession & { exercises: Parameters<typeof migrateWorkoutSession>[0]["exercises"] },
                ),
              )
            : state.workouts,
        })),

      exportState: () => {
        const { user, meals, workouts, weightEntries, weeklyPlan, dailyMetrics, onboardingComplete } = get()
        return {
          user,
          meals,
          workouts,
          weightEntries,
          weeklyPlan,
          dailyMetrics,
          onboardingComplete,
          activeWorkout: null,
        }
      },
    }),
    {
      name: PERSISTENCE_KEY,
      partialize: (state): PersistedState => ({
        user: state.user,
        meals: state.meals,
        workouts: state.workouts,
        weightEntries: state.weightEntries,
        weeklyPlan: state.weeklyPlan,
        dailyMetrics: state.dailyMetrics,
        onboardingComplete: state.onboardingComplete,
      }),
      merge: (persisted, current) => {
        const merged = { ...current, ...(persisted as PersistedState) }
        const migrated = migratePersistedState(merged as PersistedState)
        return { ...merged, ...migrated }
      },
    },
  ),
)

export function createActiveExercisesFromTemplate(exercises: TemplateExercise[]): ActiveExercise[] {
  return exercises.map((ex) => ({
    name: ex.name,
    muscle: ex.muscle,
    targetSets: ex.sets,
    targetReps: ex.reps,
    sets: Array.from({ length: ex.sets }, () => ({
      weight: 0,
      reps: ex.reps,
      completed: false,
    })),
  }))
}

export function formatWorkoutDate(dateStr: string): string {
  return formatDisplayDate(dateStr)
}
