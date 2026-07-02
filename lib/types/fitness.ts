export type FitnessGoal = "Weight Loss" | "Muscle Gain" | "Maintenance"

export type User = {
  name: string
  goal: FitnessGoal
  initials: string
  weight: number
  height: number
  calorieTarget: number
  proteinTarget: number
  carbsTarget: number
  fatTarget: number
  waterTarget: number
  stepsTarget: number
  activeMinutesTarget: number
}

export type Meal = {
  id: string
  name: string
  time: string
  date: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export type SetLog = {
  weight: number
  reps: number
}

/** Exercise in a completed workout session (detailed set logs) */
export type WorkoutExercise = {
  name: string
  muscle: string
  setLogs: SetLog[]
}

/** Exercise in a workout template / planner (target sets × reps) */
export type TemplateExercise = {
  name: string
  muscle: string
  sets: number
  reps: number
}

export type WorkoutSession = {
  id: string
  title: string
  focus: string
  date: string
  completedAt: string
  duration: number
  volume: number
  exercises: WorkoutExercise[]
}

export type ExerciseSet = {
  weight: number
  reps: number
  completed: boolean
}

export type ActiveExercise = {
  name: string
  muscle: string
  targetSets: number
  targetReps: number
  sets: ExerciseSet[]
}

export type ActiveWorkout = {
  title: string
  focus: string
  startedAt: string
  exercises: ActiveExercise[]
}

export type WeightEntry = {
  id: string
  weight: number
  date: string
}

export type DailyMetrics = {
  date: string
  water: number
  steps: number
  activeMinutes: number
}

export type PlannerDayStatus = "done" | "today" | "rest" | "upcoming"

export type PlannerDay = {
  day: string
  short: string
  title: string
  focus: string
  status: PlannerDayStatus
  templateExercises?: TemplateExercise[]
  workoutId?: string
}

export type Recommendation = {
  id: string
  title: string
  reason: string
  tag: string
  duration: string
}

export type MacroTotals = {
  protein: number
  carbs: number
  fat: number
  calories: number
}

export type AppState = {
  user: User
  meals: Meal[]
  workouts: WorkoutSession[]
  weightEntries: WeightEntry[]
  weeklyPlan: PlannerDay[]
  dailyMetrics: DailyMetrics[]
  onboardingComplete: boolean
  activeWorkout: ActiveWorkout | null
}

export type WorkoutTemplate = {
  title: string
  focus: string
  exercises: TemplateExercise[]
}
