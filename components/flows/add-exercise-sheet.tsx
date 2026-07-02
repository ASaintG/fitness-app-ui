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
import { useWorkouts } from "@/hooks/use-workouts"
import { MUSCLE_GROUPS, WORKOUT_TEMPLATES } from "@/lib/data/seed"
import { getUniqueTemplateExercises } from "@/lib/data/workouts"

const suggestions = getUniqueTemplateExercises(WORKOUT_TEMPLATES)

type AddExerciseSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddExerciseSheet({ open, onOpenChange }: AddExerciseSheetProps) {
  const { addExercise } = useWorkouts()
  const [name, setName] = useState("")
  const [muscle, setMuscle] = useState<string>("Chest")
  const [sets, setSets] = useState("3")
  const [reps, setReps] = useState("10")

  function reset() {
    setName("")
    setMuscle("Chest")
    setSets("3")
    setReps("10")
  }

  function handleAdd() {
    if (!name.trim()) {
      toast.error("Enter an exercise name")
      return
    }
    addExercise({
      name: name.trim(),
      muscle,
      sets: parseInt(sets, 10) || 3,
      reps: parseInt(reps, 10) || 10,
    })
    toast.success("Exercise added")
    reset()
    onOpenChange(false)
  }

  function applySuggestion(s: (typeof suggestions)[number]) {
    setName(s.name)
    setMuscle(s.muscle)
    setSets(String(s.sets))
    setReps(String(s.reps))
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent onClose={() => onOpenChange(false)}>
        <SheetHeader>
          <SheetTitle>Add exercise</SheetTitle>
          <SheetDescription>Add a custom exercise or pick from suggestions.</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ex-name">Exercise name</Label>
            <Input
              id="ex-name"
              placeholder="Barbell Row"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Muscle group</Label>
            <Select value={muscle} onValueChange={(v) => v && setMuscle(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MUSCLE_GROUPS.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="ex-sets">Sets</Label>
              <Input id="ex-sets" type="number" min="1" value={sets} onChange={(e) => setSets(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ex-reps">Reps</Label>
              <Input id="ex-reps" type="number" min="1" value={reps} onChange={(e) => setReps(e.target.value)} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Suggestions</Label>
            <div className="max-h-40 overflow-y-auto rounded-lg border border-border">
              {suggestions.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => applySuggestion(s)}
                  className="flex w-full items-center justify-between border-b border-border px-3 py-2 text-left text-sm last:border-0 hover:bg-muted/50"
                >
                  <span className="font-medium text-foreground">{s.name}</span>
                  <span className="text-xs text-muted-foreground">{s.muscle}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <SheetFooter>
          <Button className="w-full" onClick={handleAdd}>
            Add exercise
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
