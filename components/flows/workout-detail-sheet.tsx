"use client"

import { Clock, Dumbbell, Layers } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { PlannerDay, SetLog, TemplateExercise, WorkoutExercise, WorkoutSession } from "@/lib/types/fitness"

type WorkoutDetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  workout: WorkoutSession | null
  plannerDay?: PlannerDay | null
  mode: "completed" | "template"
  onStart?: () => void
}

function ExerciseCard({
  name,
  muscle,
  setLogs,
}: {
  name: string
  muscle: string
  setLogs: SetLog[]
}) {
  return (
    <div className="flex h-full flex-col rounded-xl border border-border p-4">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15">
          <Dumbbell className="size-4 text-primary" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{name}</p>
          <p className="text-xs text-muted-foreground">{muscle}</p>
        </div>
      </div>
      {setLogs.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {setLogs.map((log, i) => (
            <div
              key={i}
              className="flex flex-col rounded-lg bg-muted/50 px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-xs text-muted-foreground sm:text-sm">Set {i + 1}</span>
              <span className="font-mono font-medium text-foreground">
                {log.weight}kg × {log.reps}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No sets logged</p>
      )}
    </div>
  )
}

function TemplateExerciseCard({ ex }: { ex: TemplateExercise }) {
  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-border p-4">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15">
          <Dumbbell className="size-4 text-primary" />
        </span>
        <div>
          <p className="font-semibold text-foreground">{ex.name}</p>
          <p className="text-xs text-muted-foreground">{ex.muscle}</p>
        </div>
      </div>
      <p className="font-mono text-sm text-muted-foreground">
        {ex.sets} sets × {ex.reps} reps
      </p>
    </div>
  )
}

export function WorkoutDetailSheet({
  open,
  onOpenChange,
  workout,
  plannerDay,
  mode,
  onStart,
}: WorkoutDetailSheetProps) {
  const title = workout?.title ?? plannerDay?.title ?? "Workout"
  const focus = workout?.focus ?? plannerDay?.focus ?? ""
  const exercises: WorkoutExercise[] = workout?.exercises ?? []
  const templateExercises = plannerDay?.templateExercises ?? []

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        variant="responsive"
        size="wide"
        onClose={() => onOpenChange(false)}
        className="overflow-y-auto"
      >
        <SheetHeader className="md:mb-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-6">
            <div className="min-w-0">
              <SheetTitle className="text-xl md:text-2xl">{title}</SheetTitle>
              <SheetDescription className="mt-1">{focus}</SheetDescription>
            </div>

            {workout && mode === "completed" ? (
              <div className="flex shrink-0 flex-wrap gap-4 text-sm text-muted-foreground md:justify-end">
                <span className="flex items-center gap-1.5">
                  <Clock className="size-4" />
                  {workout.duration} min
                </span>
                <span className="flex items-center gap-1.5">
                  <Layers className="size-4" />
                  {workout.volume}k kg
                </span>
              </div>
            ) : null}
          </div>
        </SheetHeader>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          {mode === "completed" && exercises.length > 0
            ? exercises.map((ex) => (
                <ExerciseCard key={ex.name} name={ex.name} muscle={ex.muscle} setLogs={ex.setLogs} />
              ))
            : null}

          {mode === "template" && templateExercises.length > 0
            ? templateExercises.map((ex) => <TemplateExerciseCard key={ex.name} ex={ex} />)
            : null}
        </div>

        {mode === "completed" && !workout ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No workout data found for this day. Complete a session to see details here.
          </p>
        ) : null}

        {mode === "template" && plannerDay?.status === "rest" ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Rest day — focus on recovery, mobility, or light stretching.
          </p>
        ) : null}

        {mode === "template" && onStart && plannerDay?.status !== "rest" && plannerDay?.status !== "done" ? (
          <SheetFooter className="md:flex-row md:justify-end">
            <Button className="w-full md:w-auto md:min-w-48" onClick={onStart}>
              Start this workout
            </Button>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
