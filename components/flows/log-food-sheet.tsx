"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useMeals } from "@/hooks/use-meals"

const MEAL_TYPES = ["Breakfast", "Lunch", "Snack", "Dinner"] as const

type LogFoodSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LogFoodSheet({ open, onOpenChange }: LogFoodSheetProps) {
  const { addMeal } = useMeals()
  const [name, setName] = useState("")
  const [mealType, setMealType] = useState<string>("Lunch")
  const [calories, setCalories] = useState("")
  const [protein, setProtein] = useState("")
  const [carbs, setCarbs] = useState("")
  const [fat, setFat] = useState("")

  function reset() {
    setName("")
    setMealType("Lunch")
    setCalories("")
    setProtein("")
    setCarbs("")
    setFat("")
  }

  function handleSubmit() {
    const cal = parseInt(calories, 10)
    if (!name.trim() || !cal || cal <= 0) {
      toast.error("Enter a food name and valid calories")
      return
    }

    const now = new Date()
    const timeStr = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })

    addMeal({
      name: name.trim(),
      time: `${mealType} · ${timeStr}`,
      calories: cal,
      protein: parseInt(protein, 10) || 0,
      carbs: parseInt(carbs, 10) || 0,
      fat: parseInt(fat, 10) || 0,
    })

    toast.success("Meal logged")
    reset()
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent onClose={() => onOpenChange(false)}>
        <SheetHeader>
          <SheetTitle>Log food</SheetTitle>
          <SheetDescription>Add a meal to today&apos;s nutrition log.</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4 overflow-y-auto">
          <div className="flex flex-col gap-2">
            <Label htmlFor="food-name">Food name</Label>
            <Input
              id="food-name"
              placeholder="Grilled chicken bowl"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Meal type</Label>
            <Select value={mealType} onValueChange={(v) => v && setMealType(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MEAL_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="calories">Calories</Label>
              <Input
                id="calories"
                type="number"
                min="1"
                placeholder="500"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="protein">Protein (g)</Label>
              <Input
                id="protein"
                type="number"
                min="0"
                placeholder="40"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="carbs">Carbs (g)</Label>
              <Input
                id="carbs"
                type="number"
                min="0"
                placeholder="50"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="fat">Fat (g)</Label>
              <Input
                id="fat"
                type="number"
                min="0"
                placeholder="15"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
              />
            </div>
          </div>
        </div>

        <SheetFooter>
          <Button className="w-full" onClick={handleSubmit}>
            Add to log
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
