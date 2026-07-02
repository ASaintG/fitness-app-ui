import type { PlannerDay, SetLog, TemplateExercise, WorkoutExercise, WorkoutSession } from "@/lib/types/fitness"

type LegacyWorkoutExercise = {
  name: string
  muscle: string
  sets?: number
  reps?: number
  setLogs?: SetLog[]
}

export function migrateWorkoutExercise(ex: LegacyWorkoutExercise): WorkoutExercise {
  if (ex.setLogs && ex.setLogs.length > 0) {
    return { name: ex.name, muscle: ex.muscle, setLogs: ex.setLogs }
  }
  if (ex.sets && ex.reps) {
    return {
      name: ex.name,
      muscle: ex.muscle,
      setLogs: Array.from({ length: ex.sets }, (_, i) => ({
        weight: 60 + i * 2.5,
        reps: ex.reps!,
      })),
    }
  }
  return { name: ex.name, muscle: ex.muscle, setLogs: [] }
}

export function migrateWorkoutSession(workout: WorkoutSession & { exercises: LegacyWorkoutExercise[] }): WorkoutSession {
  return {
    ...workout,
    exercises: workout.exercises.map(migrateWorkoutExercise),
  }
}

export function getWeekdayDate(dayName: string): string {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const target = days.indexOf(dayName)
  if (target === -1) return ""

  const now = new Date()
  const current = now.getDay()
  let diff = target - current
  if (diff > 0) diff -= 7

  const d = new Date(now)
  d.setDate(d.getDate() + diff)
  return d.toISOString().slice(0, 10)
}

export function getWorkoutForPlannerDay(day: PlannerDay, workouts: WorkoutSession[]): WorkoutSession | null {
  if (day.workoutId) {
    const linked = workouts.find((w) => w.id === day.workoutId)
    if (linked) return linked
  }

  const dayDate = getWeekdayDate(day.day)
  const byTitleAndDate = workouts.find(
    (w) => w.title === day.title && w.completedAt.slice(0, 10) === dayDate,
  )
  if (byTitleAndDate) return byTitleAndDate

  return workouts.find((w) => w.title === day.title) ?? null
}

export function templateToSetLogs(ex: TemplateExercise): SetLog[] {
  return Array.from({ length: ex.sets }, () => ({ weight: 0, reps: ex.reps }))
}

export function getUniqueTemplateExercises(
  templates: Record<string, TemplateExercise[]>,
): TemplateExercise[] {
  const seen = new Set<string>()
  const result: TemplateExercise[] = []
  for (const exercises of Object.values(templates)) {
    for (const ex of exercises) {
      if (!seen.has(ex.name)) {
        seen.add(ex.name)
        result.push(ex)
      }
    }
  }
  return result.sort((a, b) => a.name.localeCompare(b.name))
}
