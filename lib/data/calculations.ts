import type {
  ActiveWorkout,
  DailyMetrics,
  FitnessGoal,
  MacroTotals,
  Meal,
  PlannerDay,
  Recommendation,
  User,
  WeightEntry,
  WorkoutSession,
} from "@/lib/types/fitness"

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const

export function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10)
}

export function formatDisplayDate(dateStr: string): string {
  const today = getTodayDateString()
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().slice(0, 10)

  if (dateStr === today) return "Today"
  if (dateStr === yesterdayStr) return "Yesterday"

  const date = new Date(dateStr + "T12:00:00")
  const diffDays = Math.floor((new Date(today + "T12:00:00").getTime() - date.getTime()) / 86400000)
  if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`

  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function computeBMR(weightKg: number, heightCm: number, age = 30): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
}

export function computeCalorieTarget(user: Pick<User, "weight" | "height" | "goal">): number {
  const bmr = computeBMR(user.weight, user.height)
  const tdee = bmr * 1.55

  switch (user.goal) {
    case "Weight Loss":
      return Math.round(tdee - 500)
    case "Muscle Gain":
      return Math.round(tdee + 300)
    default:
      return Math.round(tdee)
  }
}

export function computeMacroTargets(user: Pick<User, "weight" | "goal" | "calorieTarget">): {
  protein: number
  carbs: number
  fat: number
} {
  const proteinPerKg = user.goal === "Muscle Gain" ? 2.0 : user.goal === "Weight Loss" ? 1.8 : 1.6
  const protein = Math.round(user.weight * proteinPerKg)
  const fat = Math.round((user.calorieTarget * 0.25) / 9)
  const carbs = Math.round((user.calorieTarget - protein * 4 - fat * 9) / 4)

  return { protein, carbs, fat: Math.max(fat, 40) }
}

export function buildUserTargets(
  name: string,
  weight: number,
  height: number,
  goal: FitnessGoal,
): User {
  const calorieTarget = computeCalorieTarget({ weight, height, goal })
  const macros = computeMacroTargets({ weight, goal, calorieTarget })

  return {
    name,
    goal,
    initials: getInitials(name),
    weight,
    height,
    calorieTarget,
    proteinTarget: macros.protein,
    carbsTarget: macros.carbs,
    fatTarget: macros.fat,
    waterTarget: 3,
    stepsTarget: 10000,
    activeMinutesTarget: 60,
  }
}

export function computeMacrosFromMeals(meals: Meal[]): MacroTotals {
  return meals.reduce(
    (acc, meal) => ({
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
      calories: acc.calories + meal.calories,
    }),
    { protein: 0, carbs: 0, fat: 0, calories: 0 },
  )
}

export function getMealsForDate(meals: Meal[], date: string): Meal[] {
  return meals.filter((m) => m.date === date)
}

export function getDailyMetricsForDate(metrics: DailyMetrics[], date: string): DailyMetrics {
  return (
    metrics.find((m) => m.date === date) ?? {
      date,
      water: 0,
      steps: 0,
      activeMinutes: 0,
    }
  )
}

export function computeBMI(weight: number, height: number): number {
  const heightM = height / 100
  return Math.round((weight / (heightM * heightM)) * 10) / 10
}

export function computeStreak(workouts: WorkoutSession[]): number {
  if (workouts.length === 0) return 0

  const dates = new Set(
    workouts.map((w) => w.completedAt.slice(0, 10)),
  )
  let streak = 0
  const cursor = new Date()

  while (true) {
    const key = cursor.toISOString().slice(0, 10)
    if (dates.has(key)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else if (streak === 0 && key === getTodayDateString()) {
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }

  return streak
}

const MUSCLE_GROUP_MAP: Record<string, string> = {
  Chest: "Chest",
  Back: "Back",
  Shoulders: "Shoulders",
  Biceps: "Arms",
  Triceps: "Arms",
  Quads: "Legs",
  Hamstrings: "Legs",
  Glutes: "Legs",
  Calves: "Legs",
  Core: "Core",
}

export function computeMuscleBalance(workouts: WorkoutSession[], days = 14): { group: string; sessions: number }[] {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)
  const cutoffStr = cutoff.toISOString().slice(0, 10)

  const counts: Record<string, number> = {
    Chest: 0,
    Back: 0,
    Shoulders: 0,
    Arms: 0,
    Legs: 0,
    Core: 0,
  }

  for (const workout of workouts) {
    if (workout.completedAt.slice(0, 10) < cutoffStr) continue
    const groupsHit = new Set<string>()
    for (const ex of workout.exercises) {
      const group = MUSCLE_GROUP_MAP[ex.muscle] ?? ex.muscle
      groupsHit.add(group)
    }
    for (const group of groupsHit) {
      if (group in counts) counts[group]++
    }
  }

  return Object.entries(counts).map(([group, sessions]) => ({ group, sessions }))
}

export function computeWeeklyEnergy(
  meals: Meal[],
  workouts: WorkoutSession[],
): { day: string; intake: number; burned: number }[] {
  const result: { day: string; intake: number; burned: number }[] = []
  const today = new Date()

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().slice(0, 10)
    const dayLabel = DAY_LABELS[d.getDay()]

    const intake = meals
      .filter((m) => m.date === dateStr)
      .reduce((sum, m) => sum + m.calories, 0)

    const burned = workouts
      .filter((w) => w.completedAt.slice(0, 10) === dateStr)
      .reduce((sum, w) => sum + w.duration * 8 + 400, 0)

    result.push({ day: dayLabel, intake, burned: burned || (intake > 0 ? Math.round(intake * 1.1) : 0) })
  }

  return result
}

export function formatWeightTrend(entries: WeightEntry[]): { label: string; value: number }[] {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  const recent = sorted.slice(-8)

  return recent.map((entry, i) => ({
    label: `W${i + 1}`,
    value: entry.weight,
  }))
}

export function buildRecommendations(
  muscleBalance: { group: string; sessions: number }[],
  weeklyPlan: PlannerDay[],
): Recommendation[] {
  const recs: Recommendation[] = []
  const legs = muscleBalance.find((m) => m.group === "Legs")?.sessions ?? 0
  const core = muscleBalance.find((m) => m.group === "Core")?.sessions ?? 0
  const upper =
    (muscleBalance.find((m) => m.group === "Chest")?.sessions ?? 0) +
    (muscleBalance.find((m) => m.group === "Back")?.sessions ?? 0) +
    (muscleBalance.find((m) => m.group === "Shoulders")?.sessions ?? 0)

  if (legs <= 1) {
    recs.push({
      id: "r1",
      title: "Lower Body Power",
      reason: "You've trained upper body frequently. Time to balance with legs.",
      tag: "Recommended",
      duration: "55 min",
    })
  }

  if (upper >= 4) {
    recs.push({
      id: "r2",
      title: "Active Recovery Mobility",
      reason: "Your training volume is high. A mobility session aids recovery.",
      tag: "Recovery",
      duration: "25 min",
    })
  }

  if (core <= 2) {
    recs.push({
      id: "r3",
      title: "Core & Stability",
      reason: "Core was only hit a few times recently — add stability work.",
      tag: "Balance",
      duration: "30 min",
    })
  }

  const todayPlan = weeklyPlan.find((d) => d.status === "today")
  if (todayPlan && todayPlan.status !== "rest" && !recs.some((r) => r.title === todayPlan.title)) {
    recs.unshift({
      id: "r0",
      title: todayPlan.title,
      reason: `Scheduled for today: ${todayPlan.focus}`,
      tag: "Today",
      duration: "60 min",
    })
  }

  return recs.slice(0, 3)
}

export function buildDailyTips(
  user: User,
  todayMeals: Meal[],
  todayMetrics: DailyMetrics,
): string[] {
  const macros = computeMacrosFromMeals(todayMeals)
  const waterRemaining = Math.max(0, user.waterTarget - todayMetrics.water)

  return [
    `Aim for 1.6–2.2g of protein per kg of body weight to support ${user.goal.toLowerCase()}.`,
    waterRemaining > 0
      ? `You're ${waterRemaining.toFixed(1)}L short on water today — hydration improves performance and recovery.`
      : "Great job hitting your water goal today!",
    macros.protein < user.proteinTarget
      ? `You need ${user.proteinTarget - macros.protein}g more protein today to hit your target.`
      : "Sleep 7–9 hours tonight; recovery is when muscle actually grows.",
  ]
}

export function computeWorkoutVolume(exercises: ActiveWorkout["exercises"]): number {
  let total = 0
  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (set.completed) total += set.weight * set.reps
    }
  }
  return Math.round((total / 1000) * 10) / 10
}

export function estimateBodyFat(bmi: number): number {
  return Math.round((1.2 * bmi + 0.23 * 30 - 5.4) * 10) / 10
}

export function estimateMuscleMass(weight: number, bodyFat: number): number {
  return Math.round(weight * (1 - bodyFat / 100) * 0.5 * 10) / 10
}
