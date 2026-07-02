"use client"

import { useEffect, useState } from "react"
import { Check, Clock, Plus, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { AddExerciseSheet } from "@/components/flows/add-exercise-sheet"
import { useWorkouts } from "@/hooks/use-workouts"
import { cn } from "@/lib/utils"

type ActiveWorkoutScreenProps = {
  onClose: () => void
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

export function ActiveWorkoutScreen({ onClose }: ActiveWorkoutScreenProps) {
  const {
    activeWorkout,
    logSet,
    toggleSetComplete,
    addSet,
    removeSet,
    removeExercise,
    finishWorkout,
    cancelWorkout,
  } = useWorkouts()

  const [elapsed, setElapsed] = useState(0)
  const [weightInputs, setWeightInputs] = useState<Record<string, string>>({})
  const [addExerciseOpen, setAddExerciseOpen] = useState(false)

  useEffect(() => {
    if (!activeWorkout) return
    const start = new Date(activeWorkout.startedAt).getTime()
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [activeWorkout])

  if (!activeWorkout) return null

  function handleFinish() {
    finishWorkout()
    toast.success("Workout saved!")
    onClose()
  }

  function handleCancel() {
    cancelWorkout()
    onClose()
  }

  function key(exIdx: number, setIdx: number) {
    return `${exIdx}-${setIdx}`
  }

  function handleRemoveSet(exIdx: number, setIdx: number) {
    removeSet(exIdx, setIdx)
    setWeightInputs((prev) => {
      const next = { ...prev }
      delete next[key(exIdx, setIdx)]
      return next
    })
  }

  return (
    <div className="fixed inset-0 z-[60] mx-auto flex w-full max-w-lg flex-col bg-background lg:max-w-2xl">
      <header className="flex items-center justify-between border-b border-border px-5 py-4">
        <button type="button" onClick={handleCancel} aria-label="Cancel workout">
          <X className="size-5 text-muted-foreground" />
        </button>
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Active session</p>
          <p className="font-semibold text-foreground">{activeWorkout.title}</p>
        </div>
        <div className="flex items-center gap-1 text-sm font-mono text-accent">
          <Clock className="size-4" />
          {formatElapsed(elapsed)}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        <p className="mb-4 text-sm text-muted-foreground">{activeWorkout.focus}</p>

        <div className="flex flex-col gap-4">
          {activeWorkout.exercises.map((exercise, exIdx) => (
            <Card key={`${exercise.name}-${exIdx}`} className="gap-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{exercise.name}</p>
                  <p className="text-xs text-muted-foreground">{exercise.muscle}</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Remove ${exercise.name}`}
                  onClick={() => removeExercise(exIdx)}
                >
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </div>

              <div className="flex flex-col gap-2">
                {exercise.sets.map((set, setIdx) => (
                  <div key={setIdx} className="flex items-center gap-2">
                    <span className="w-6 text-xs text-muted-foreground">{setIdx + 1}</span>
                    <Input
                      type="number"
                      min="0"
                      placeholder="kg"
                      className="h-8 w-20"
                      value={weightInputs[key(exIdx, setIdx)] ?? (set.weight || "")}
                      onChange={(e) =>
                        setWeightInputs((prev) => ({ ...prev, [key(exIdx, setIdx)]: e.target.value }))
                      }
                      onBlur={() => {
                        const w = parseFloat(weightInputs[key(exIdx, setIdx)] ?? String(set.weight))
                        if (!isNaN(w)) logSet(exIdx, setIdx, w, set.reps)
                      }}
                    />
                    <span className="text-sm text-muted-foreground">×</span>
                    <Input
                      type="number"
                      min="1"
                      className="h-8 w-16"
                      value={set.reps}
                      onChange={(e) => {
                        const reps = parseInt(e.target.value, 10) || set.reps
                        const w = parseFloat(weightInputs[key(exIdx, setIdx)] ?? String(set.weight)) || 0
                        logSet(exIdx, setIdx, w, reps)
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => toggleSetComplete(exIdx, setIdx)}
                      className={cn(
                        "flex size-8 items-center justify-center rounded-lg border transition-colors",
                        set.completed
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border text-muted-foreground",
                      )}
                      aria-label={set.completed ? "Mark incomplete" : "Mark complete"}
                    >
                      <Check className="size-4" />
                    </button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      disabled={exercise.sets.length <= 1}
                      aria-label="Remove set"
                      onClick={() => handleRemoveSet(exIdx, setIdx)}
                    >
                      <Trash2 className="size-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                className="w-full gap-1"
                onClick={() => addSet(exIdx)}
              >
                <Plus className="size-3.5" />
                Add set
              </Button>
            </Card>
          ))}

          <Button variant="outline" className="w-full gap-2" onClick={() => setAddExerciseOpen(true)}>
            <Plus className="size-4" />
            Add exercise
          </Button>
        </div>
      </div>

      <footer className="border-t border-border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <Button className="w-full" size="lg" onClick={handleFinish}>
          Finish workout
        </Button>
      </footer>

      <AddExerciseSheet open={addExerciseOpen} onOpenChange={setAddExerciseOpen} />
    </div>
  )
}
