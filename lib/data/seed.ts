import type { AppState, PlannerDay, TemplateExercise, WorkoutExercise } from "@/lib/types/fitness"
import { buildUserTargets, getTodayDateString } from "@/lib/data/calculations"
import { templateToSetLogs } from "@/lib/data/workouts"

const today = getTodayDateString()

const pushExercises: TemplateExercise[] = [
  { name: "Barbell Bench Press", sets: 4, reps: 8, muscle: "Chest" },
  { name: "Overhead Press", sets: 3, reps: 10, muscle: "Shoulders" },
  { name: "Incline Dumbbell Press", sets: 3, reps: 12, muscle: "Chest" },
  { name: "Cable Tricep Pushdown", sets: 4, reps: 15, muscle: "Triceps" },
]

const pullExercises: TemplateExercise[] = [
  { name: "Deadlift", sets: 4, reps: 6, muscle: "Back" },
  { name: "Pull-ups", sets: 4, reps: 10, muscle: "Back" },
  { name: "Barbell Row", sets: 3, reps: 10, muscle: "Back" },
  { name: "Hammer Curls", sets: 3, reps: 12, muscle: "Biceps" },
]

const legExercises: TemplateExercise[] = [
  { name: "Back Squat", sets: 5, reps: 5, muscle: "Quads" },
  { name: "Romanian Deadlift", sets: 3, reps: 10, muscle: "Hamstrings" },
  { name: "Leg Press", sets: 3, reps: 12, muscle: "Quads" },
  { name: "Calf Raises", sets: 4, reps: 18, muscle: "Calves" },
]

const lowerBodyExercises: TemplateExercise[] = [
  { name: "Front Squat", sets: 4, reps: 6, muscle: "Quads" },
  { name: "Bulgarian Split Squat", sets: 3, reps: 10, muscle: "Glutes" },
  { name: "Leg Curl", sets: 3, reps: 12, muscle: "Hamstrings" },
  { name: "Hip Thrust", sets: 4, reps: 10, muscle: "Glutes" },
]

const upperHypertrophyExercises: TemplateExercise[] = [
  { name: "Lat Pulldown", sets: 4, reps: 12, muscle: "Back" },
  { name: "Cable Row", sets: 3, reps: 12, muscle: "Back" },
  { name: "Lateral Raises", sets: 3, reps: 15, muscle: "Shoulders" },
  { name: "EZ Bar Curl", sets: 3, reps: 12, muscle: "Biceps" },
]

export const WORKOUT_TEMPLATES: Record<string, TemplateExercise[]> = {
  "Push Day": pushExercises,
  "Pull Day": pullExercises,
  "Leg Day": legExercises,
  "Lower Body Power": lowerBodyExercises,
  "Upper Body Hypertrophy": upperHypertrophyExercises,
}

export const MUSCLE_GROUPS = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Core",
] as const

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

function toWorkoutExercises(templates: TemplateExercise[]): WorkoutExercise[] {
  return templates.map((ex) => ({
    name: ex.name,
    muscle: ex.muscle,
    setLogs: templateToSetLogs(ex).map((log, i) => ({
      weight: 60 + i * 5,
      reps: log.reps,
    })),
  }))
}

export function getWeeklyPlan(workoutIds?: Record<string, string>): PlannerDay[] {
  return [
    {
      day: "Monday",
      short: "Mon",
      title: "Push Day",
      focus: "Chest · Shoulders",
      status: "done",
      templateExercises: pushExercises,
      workoutId: workoutIds?.Monday,
    },
    {
      day: "Tuesday",
      short: "Tue",
      title: "Pull Day",
      focus: "Back · Biceps",
      status: "done",
      templateExercises: pullExercises,
      workoutId: workoutIds?.Tuesday,
    },
    {
      day: "Wednesday",
      short: "Wed",
      title: "Leg Day",
      focus: "Quads · Glutes",
      status: "done",
      templateExercises: legExercises,
      workoutId: workoutIds?.Wednesday,
    },
    {
      day: "Thursday",
      short: "Thu",
      title: "Push Day",
      focus: "Chest · Triceps",
      status: "done",
      templateExercises: pushExercises,
      workoutId: workoutIds?.Thursday,
    },
    {
      day: "Friday",
      short: "Fri",
      title: "Lower Body Power",
      focus: "Legs · Recommended",
      status: "today",
      templateExercises: lowerBodyExercises,
    },
    {
      day: "Saturday",
      short: "Sat",
      title: "Upper Body Hypertrophy",
      focus: "Back · Arms",
      status: "upcoming",
      templateExercises: upperHypertrophyExercises,
    },
    {
      day: "Sunday",
      short: "Sun",
      title: "Rest & Mobility",
      focus: "Active recovery",
      status: "rest",
    },
  ]
}

export function getSeedState(): AppState {
  const user = buildUserTargets("Jordan Reyes", 80.9, 181, "Muscle Gain")

  const workouts = [
    {
      id: "w1",
      title: "Push Day",
      focus: "Chest · Shoulders · Triceps",
      date: daysAgo(4),
      completedAt: daysAgo(4) + "T10:30:00",
      duration: 58,
      volume: 8.4,
      exercises: toWorkoutExercises(pushExercises),
    },
    {
      id: "w2",
      title: "Pull Day",
      focus: "Back · Biceps",
      date: daysAgo(3),
      completedAt: daysAgo(3) + "T11:00:00",
      duration: 64,
      volume: 9.1,
      exercises: toWorkoutExercises(pullExercises),
    },
    {
      id: "w3",
      title: "Leg Day",
      focus: "Quads · Hamstrings · Glutes",
      date: daysAgo(2),
      completedAt: daysAgo(2) + "T09:45:00",
      duration: 71,
      volume: 11.2,
      exercises: toWorkoutExercises(legExercises),
    },
    {
      id: "w4",
      title: "Push Day",
      focus: "Chest · Triceps",
      date: daysAgo(1),
      completedAt: daysAgo(1) + "T18:00:00",
      duration: 55,
      volume: 7.8,
      exercises: toWorkoutExercises(pushExercises),
    },
  ]

  return {
    user,
    onboardingComplete: true,
    activeWorkout: null,
    meals: [
      {
        id: "m1",
        name: "Oatmeal, berries & whey",
        time: "Breakfast · 7:40 AM",
        date: today,
        calories: 480,
        protein: 38,
        carbs: 62,
        fat: 9,
      },
      {
        id: "m2",
        name: "Grilled chicken & rice bowl",
        time: "Lunch · 12:30 PM",
        date: today,
        calories: 720,
        protein: 58,
        carbs: 84,
        fat: 18,
      },
      {
        id: "m3",
        name: "Greek yogurt & almonds",
        time: "Snack · 3:45 PM",
        date: today,
        calories: 320,
        protein: 24,
        carbs: 22,
        fat: 16,
      },
      {
        id: "m4",
        name: "Salmon & sweet potato",
        time: "Dinner · 7:15 PM",
        date: today,
        calories: 320,
        protein: 22,
        carbs: 40,
        fat: 15,
      },
    ],
    workouts,
    weightEntries: [
      { id: "we1", weight: 78.4, date: daysAgo(49) },
      { id: "we2", weight: 78.1, date: daysAgo(42) },
      { id: "we3", weight: 78.6, date: daysAgo(35) },
      { id: "we4", weight: 79.2, date: daysAgo(28) },
      { id: "we5", weight: 79.5, date: daysAgo(21) },
      { id: "we6", weight: 80.1, date: daysAgo(14) },
      { id: "we7", weight: 80.4, date: daysAgo(7) },
      { id: "we8", weight: 80.9, date: today },
    ],
    weeklyPlan: getWeeklyPlan({
      Monday: "w1",
      Tuesday: "w2",
      Wednesday: "w3",
      Thursday: "w4",
    }),
    dailyMetrics: [
      {
        date: today,
        water: 1.6,
        steps: 7320,
        activeMinutes: 42,
      },
    ],
  }
}

export const MEAL_SUGGESTIONS = [
  { name: "Cottage cheese & honey", time: "Snack", calories: 240, protein: 26, carbs: 18, fat: 6 },
  { name: "Tuna & egg salad", time: "Lunch", calories: 380, protein: 40, carbs: 8, fat: 20 },
]
