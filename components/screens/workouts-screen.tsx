"use client"

import { useState } from "react"
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts"
import { toast } from "sonner"
import { Check, Clock, Dumbbell, Sparkles, Moon, ChevronRight, Layers } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ScreenHeader } from "@/components/screen-header"
import { WorkoutDetailSheet } from "@/components/flows/workout-detail-sheet"
import { useWorkouts } from "@/hooks/use-workouts"
import { useRecommendations } from "@/hooks/use-recommendations"
import { createActiveExercisesFromTemplate } from "@/lib/store/fitness-store"
import type { PlannerDay, WorkoutSession } from "@/lib/types/fitness"
import { cn } from "@/lib/utils"

const statusStyles: Record<string, { dot: string; label: string }> = {
  done: { dot: "bg-primary", label: "Completed" },
  today: { dot: "bg-accent", label: "Today" },
  rest: { dot: "bg-muted-foreground/40", label: "Rest" },
  upcoming: { dot: "bg-border", label: "Upcoming" },
}

export function WorkoutsScreen({ onStartWorkout }: { onStartWorkout: () => void }) {
  const {
    workouts,
    weeklyPlan,
    muscleBalance,
    completedCount,
    startWorkout,
    resolveWorkoutForDay,
  } = useWorkouts()
  const { recommendations } = useRecommendations()

  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedDay, setSelectedDay] = useState<PlannerDay | null>(null)
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutSession | null>(null)
  const [detailMode, setDetailMode] = useState<"completed" | "template">("completed")

  function handleStart(day: PlannerDay) {
    if (!day.templateExercises?.length) return
    const exercises = createActiveExercisesFromTemplate(day.templateExercises)
    startWorkout(day.title, day.focus, exercises)
    setDetailOpen(false)
    onStartWorkout()
  }

  function openPlannerDay(day: PlannerDay) {
    setSelectedDay(day)

    if (day.status === "rest") {
      setSelectedWorkout(null)
      setDetailMode("template")
      setDetailOpen(true)
      return
    }

    if (day.status === "done") {
      const workout = resolveWorkoutForDay(day)
      setSelectedWorkout(workout)
      setDetailMode("completed")
      setDetailOpen(true)
      if (!workout) {
        toast.info("No workout log found for this day yet.")
      }
      return
    }

    setSelectedWorkout(null)
    setDetailMode("template")
    setDetailOpen(true)
  }

  function openHistoryWorkout(workout: WorkoutSession) {
    setSelectedDay(null)
    setSelectedWorkout(workout)
    setDetailMode("completed")
    setDetailOpen(true)
  }

  return (
    <div className="flex flex-col gap-5">
      <ScreenHeader eyebrow="Train smarter" title="Workouts" />

      <Tabs defaultValue="planner" className="gap-5">
        <div className="px-5 lg:px-0">
          <TabsList className="w-full">
            <TabsTrigger value="planner" className="flex-1">
              Planner
            </TabsTrigger>
            <TabsTrigger value="history" className="flex-1">
              History
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex-1">
              Insights
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="planner" className="flex flex-col gap-4">
          <section className="px-5 lg:px-0">
            <Card className="gap-3 border-0 bg-foreground p-5 text-background">
              <div className="flex items-center justify-between">
                <p className="text-sm text-background/70">This week</p>
                <Badge className="bg-background/15 text-background">{completedCount}/7 done</Badge>
              </div>
              <div className="flex items-center justify-between gap-1">
                {weeklyPlan.map((d) => (
                  <div key={d.day} className="flex flex-col items-center gap-2">
                    <span className="text-[11px] text-background/60">{d.short}</span>
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-full text-xs font-semibold",
                        d.status === "done" && "bg-primary text-primary-foreground",
                        d.status === "today" && "bg-accent text-accent-foreground ring-2 ring-background/40",
                        d.status === "rest" && "bg-background/10 text-background/50",
                        d.status === "upcoming" && "border border-background/30 text-background/60",
                      )}
                    >
                      {d.status === "done" ? <Check className="size-4" aria-hidden /> : d.short[0]}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </section>

          <section className="flex flex-col gap-3 px-5 lg:px-0">
            {weeklyPlan.map((d) => {
              const meta = statusStyles[d.status]
              const isToday = d.status === "today"
              return (
                <Card
                  key={d.day}
                  className={cn(
                    "flex flex-row items-center gap-4 p-4 transition-colors",
                    isToday && "border-accent ring-1 ring-accent/30",
                    d.status !== "today" && "cursor-pointer hover:border-primary/50",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => openPlannerDay(d)}
                    className="flex flex-1 items-center gap-4 text-left"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                      {d.status === "rest" ? (
                        <Moon className="size-5" aria-hidden />
                      ) : isToday ? (
                        <Sparkles className="size-5 text-accent" aria-hidden />
                      ) : (
                        <Dumbbell className="size-5" aria-hidden />
                      )}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">{d.day}</p>
                        <span className={cn("size-1.5 rounded-full", meta.dot)} />
                        <span className="text-xs text-muted-foreground">{meta.label}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{d.title}</p>
                      <p className="text-xs text-muted-foreground">{d.focus}</p>
                    </div>
                    {!isToday ? (
                      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    ) : null}
                  </button>
                  {isToday ? (
                    <Button size="sm" onClick={() => handleStart(d)}>
                      Start
                    </Button>
                  ) : null}
                </Card>
              )
            })}
          </section>
        </TabsContent>

        <TabsContent value="history" className="flex flex-col gap-3 px-5 lg:px-0">
          {workouts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No workouts yet. Start today&apos;s session from the Planner tab.
            </p>
          ) : (
            workouts.map((w) => (
              <Card key={w.id} className="gap-0 overflow-hidden p-0">
                <button
                  type="button"
                  onClick={() => openHistoryWorkout(w)}
                  className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-muted/30"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-foreground">
                    <Dumbbell className="size-5" aria-hidden />
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground">{w.title}</p>
                      <span className="text-xs text-muted-foreground">· {w.date}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{w.focus}</p>
                    <div className="mt-1.5 flex gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden />
                        {w.duration} min
                      </span>
                      <span className="flex items-center gap-1">
                        <Layers className="size-3.5" aria-hidden />
                        {w.volume}k kg
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
                </button>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="insights" className="flex flex-col gap-4 px-5 lg:px-0">
          <Card className="gap-2 p-5">
            <h2 className="text-base font-semibold text-foreground">Training balance</h2>
            <p className="text-sm text-muted-foreground">Sessions per muscle group · last 14 days</p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={muscleBalance} outerRadius="72%">
                  <PolarGrid stroke="oklch(0.91 0.008 140)" />
                  <PolarAngleAxis dataKey="group" tick={{ fontSize: 11, fill: "oklch(0.52 0.015 150)" }} />
                  <Radar
                    dataKey="sessions"
                    stroke="oklch(0.6 0.18 130)"
                    fill="oklch(0.78 0.2 130)"
                    fillOpacity={0.4}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-foreground">Smart suggestions</h2>
            {recommendations.map((r) => (
              <Card key={r.id} className="flex flex-row items-center gap-3 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Sparkles className="size-5" aria-hidden />
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-foreground">{r.title}</p>
                    <Badge variant="secondary" className="bg-muted text-muted-foreground">
                      {r.duration}
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{r.reason}</p>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <WorkoutDetailSheet
        open={detailOpen}
        onOpenChange={setDetailOpen}
        workout={selectedWorkout}
        plannerDay={selectedDay}
        mode={detailMode}
        onStart={
          selectedDay && selectedDay.status !== "rest" && selectedDay.status !== "done"
            ? () => handleStart(selectedDay)
            : undefined
        }
      />
    </div>
  )
}
