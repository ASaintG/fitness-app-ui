"use client"

import { useState } from "react"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
  Tooltip,
} from "recharts"
import { TrendingUp, Scale, Ruler, Activity, Droplets, Plus } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ScreenHeader } from "@/components/screen-header"
import { AddWeightDialog } from "@/components/flows/add-weight-dialog"
import { useProgress } from "@/hooks/use-progress"
import type { FitnessGoal } from "@/lib/types/fitness"
import { cn } from "@/lib/utils"

const goals: FitnessGoal[] = ["Weight Loss", "Muscle Gain", "Maintenance"]

const compRows = (body: ReturnType<typeof useProgress>["bodyComposition"]) => [
  { label: "Weight", value: `${body.weight} kg`, icon: Scale },
  { label: "Height", value: `${body.height} cm`, icon: Ruler },
  { label: "Body Fat", value: `${body.bodyFat}%`, icon: Activity },
  { label: "Muscle Mass", value: `${body.muscleMass} kg`, icon: TrendingUp },
]

export function ProgressScreen() {
  const {
    goal,
    setGoal,
    weightTrend,
    bodyComposition,
    weeklyEnergy,
    weightGain,
    hasWeightData,
  } = useProgress()
  const [weightOpen, setWeightOpen] = useState(false)

  return (
    <div className="flex flex-col gap-5">
      <ScreenHeader
        eyebrow="Your journey"
        title="Progress"
        action={
          <Button size="sm" className="gap-1.5" onClick={() => setWeightOpen(true)}>
            <Plus className="size-4" />
            Log weight
          </Button>
        }
      />

      <div className="flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {goals.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGoal(g)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              goal === g
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {g}
          </button>
        ))}
      </div>

      <section className="px-5">
        <Card className="gap-4 p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Current weight</p>
              <p className="text-3xl font-bold text-foreground">{bodyComposition.weight} kg</p>
            </div>
            {hasWeightData ? (
              <Badge className="gap-1 bg-primary/15 text-foreground">
                <TrendingUp className="size-3.5" aria-hidden />
                {Number(weightGain) >= 0 ? "+" : ""}
                {weightGain} kg
              </Badge>
            ) : null}
          </div>
          {hasWeightData && weightTrend.length > 0 ? (
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightTrend} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.78 0.2 130)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="oklch(0.78 0.2 130)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.91 0.008 140)" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "oklch(0.52 0.015 150)" }} />
                  <YAxis domain={["dataMin - 1", "dataMax + 1"]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "oklch(0.52 0.015 150)" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid oklch(0.91 0.008 140)",
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "oklch(0.52 0.015 150)" }}
                    formatter={(v) => [`${v} kg`, "Weight"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="oklch(0.6 0.18 130)"
                    strokeWidth={2.5}
                    fill="url(#weightFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Log your weight to see trends over time.</p>
          )}
        </Card>
      </section>

      <section className="px-5">
        <h2 className="mb-3 text-lg font-semibold text-foreground">Body composition</h2>
        <div className="grid grid-cols-2 gap-3">
          {compRows(bodyComposition).map((r) => {
            const Icon = r.icon
            return (
              <Card key={r.label} className="gap-1 p-4">
                <Icon className="size-5 text-primary" aria-hidden />
                <p className="mt-2 text-xl font-bold leading-none text-foreground">{r.value}</p>
                <p className="text-xs text-muted-foreground">{r.label}</p>
              </Card>
            )
          })}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 px-5">
        <Card className="gap-2 p-4">
          <div className="flex items-center gap-2">
            <Droplets className="size-5 text-[oklch(0.58_0.13_230)]" aria-hidden />
            <p className="text-sm font-medium text-foreground">Hydration</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{bodyComposition.hydration}%</p>
          <Progress value={bodyComposition.hydration} className="h-1.5" />
        </Card>
        <Card className="gap-2 p-4">
          <div className="flex items-center gap-2">
            <Activity className="size-5 text-accent" aria-hidden />
            <p className="text-sm font-medium text-foreground">BMI</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{bodyComposition.bmi}</p>
          <p className="text-xs text-muted-foreground">Healthy range</p>
        </Card>
      </section>

      <section className="px-5">
        <Card className="gap-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Energy balance</h2>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-primary" /> Intake
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-accent" /> Burned
              </span>
            </div>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyEnergy} margin={{ top: 4, right: 4, left: -24, bottom: 0 }} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.91 0.008 140)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "oklch(0.52 0.015 150)" }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "oklch(0.52 0.015 150)" }} />
                <Tooltip
                  cursor={{ fill: "oklch(0.96 0.008 140)" }}
                  contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.91 0.008 140)", fontSize: 12 }}
                />
                <Bar dataKey="intake" fill="oklch(0.78 0.2 130)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="burned" fill="oklch(0.72 0.16 55)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      <AddWeightDialog open={weightOpen} onOpenChange={setWeightOpen} />
    </div>
  )
}
