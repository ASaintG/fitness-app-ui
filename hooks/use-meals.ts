"use client"

import { useFitnessStore } from "@/lib/store/fitness-store"
import {
  computeMacrosFromMeals,
  getMealsForDate,
  getTodayDateString,
} from "@/lib/data/calculations"

export function useMeals(date = getTodayDateString()) {
  const allMeals = useFitnessStore((s) => s.meals)
  const addMeal = useFitnessStore((s) => s.addMeal)
  const removeMeal = useFitnessStore((s) => s.removeMeal)
  const user = useFitnessStore((s) => s.user)

  const meals = getMealsForDate(allMeals, date)
  const totals = computeMacrosFromMeals(meals)

  const macros = {
    protein: { current: totals.protein, target: user.proteinTarget },
    carbs: { current: totals.carbs, target: user.carbsTarget },
    fat: { current: totals.fat, target: user.fatTarget },
  }

  const calories = {
    current: totals.calories,
    target: user.calorieTarget,
  }

  return { meals, macros, calories, addMeal, removeMeal }
}
