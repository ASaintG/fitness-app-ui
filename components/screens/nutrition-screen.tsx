"use client"

import { useState } from "react"
import { Plus, Trash2, Check } from "lucide-react"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RingProgress } from "@/components/ring-progress"
import { ScreenHeader } from "@/components/screen-header"
import { LogFoodSheet } from "@/components/flows/log-food-sheet"
import { useMeals } from "@/hooks/use-meals"
import { useUser } from "@/hooks/use-user"
import { useTips } from "@/hooks/use-user"
import { MEAL_SUGGESTIONS } from "@/lib/data/seed"
import { cn } from "@/lib/utils"

const macroMeta = [
  { key: "protein" as const, label: "Protein", color: "text-primary", bar: "bg-primary", unit: "g" },
  { key: "carbs" as const, label: "Carbs", color: "text-accent", bar: "bg-accent", unit: "g" },
  { key: "fat" as const, label: "Fat", color: "text-[oklch(0.58_0.13_230)]", bar: "bg-[oklch(0.58_0.13_230)]", unit: "g" },
]

export function NutritionScreen() {
  const { meals, macros, calories, addMeal, removeMeal } = useMeals()
  const { user } = useUser()
  const tips = useTips()
  const [logOpen, setLogOpen] = useState(false)

  const calPct = Math.round((calories.current / calories.target) * 100)

  function addSuggestion(s: (typeof MEAL_SUGGESTIONS)[number]) {
    const now = new Date()
    const timeStr = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    addMeal({
      name: s.name,
      time: `${s.time} · ${timeStr}`,
      calories: s.calories,
      protein: s.protein,
      carbs: s.carbs,
      fat: s.fat,
    })
    toast.success("Meal added")
  }

  function handleRemove(id: string) {
    removeMeal(id)
    toast.success("Meal removed")
  }

  return (
    <div className="flex flex-col gap-5">
      <ScreenHeader
        eyebrow="Fuel your day"
        title="Nutrition"
        action={
          <Button size="sm" className="gap-1.5" onClick={() => setLogOpen(true)}>
            <Plus className="size-4" aria-hidden />
            Log food
          </Button>
        }
      />

      <section className="px-5">
        <Card className="flex flex-row items-center gap-5 p-5">
          <RingProgress value={calPct} size={108} strokeWidth={10}>
            <span className="text-2xl font-bold leading-none text-foreground">{calories.current.toLocaleString()}</span>
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
              / {calories.target.toLocaleString()} kcal
            </span>
          </RingProgress>
          <div className="flex flex-1 flex-col gap-3">
            {macroMeta.map((m) => {
              const data = macros[m.key]
              const pct = Math.min(100, Math.round((data.current / data.target) * 100))
              return (
                <div key={m.key}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-foreground">{m.label}</span>
                    <span className="text-muted-foreground">
                      {data.current}
                      <span className="text-xs">/{data.target}{m.unit}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full transition-all", m.bar)} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="px-5 text-lg font-semibold text-foreground">Today&apos;s log</h2>
        {meals.length === 0 ? (
          <p className="px-5 text-sm text-muted-foreground">No meals logged yet. Tap &quot;Log food&quot; to get started.</p>
        ) : (
          <div className="flex flex-col gap-3 px-5">
            {meals.map((meal) => (
              <Card key={meal.id} className="flex flex-row items-center gap-3 p-4">
                <div className="flex-1">
                  <p className="font-medium text-foreground">{meal.name}</p>
                  <p className="text-xs text-muted-foreground">{meal.time}</p>
                  <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
                    <span>P {meal.protein}g</span>
                    <span>C {meal.carbs}g</span>
                    <span>F {meal.fat}g</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-foreground">{meal.calories}</p>
                  <p className="text-xs text-muted-foreground">kcal</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Remove ${meal.name}`}
                  onClick={() => handleRemove(meal.id)}
                >
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-5">
          <h2 className="text-lg font-semibold text-foreground">Recommended meals</h2>
          <Badge variant="secondary" className="bg-primary/15 text-foreground">
            For {user.goal.toLowerCase()}
          </Badge>
        </div>
        <div className="flex flex-col gap-3 px-5">
          {MEAL_SUGGESTIONS.map((s) => (
            <Card key={s.name} className="flex flex-row items-center gap-3 border-dashed p-4">
              <div className="flex-1">
                <p className="font-medium text-foreground">{s.name}</p>
                <p className="text-xs text-muted-foreground">
                  {s.calories} kcal · P {s.protein}g · C {s.carbs}g · F {s.fat}g
                </p>
              </div>
              <Button size="icon-sm" variant="outline" aria-label={`Add ${s.name}`} onClick={() => addSuggestion(s)}>
                <Plus className="size-4" aria-hidden />
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <section className="px-5">
        <Card className="flex flex-row items-center gap-3 border-accent/30 bg-accent/5 p-4">
          <span className="flex size-9 items-center justify-center rounded-full bg-accent/15 text-accent">
            <Check className="size-5" aria-hidden />
          </span>
          <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{tips[0]}</p>
        </Card>
      </section>

      <LogFoodSheet open={logOpen} onOpenChange={setLogOpen} />
    </div>
  )
}
