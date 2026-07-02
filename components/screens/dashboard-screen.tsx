"use client"

import {
  Flame,
  Droplets,
  Footprints,
  Timer,
  ArrowRight,
  Sparkles,
  Lightbulb,
  ChevronRight,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RingProgress } from "@/components/ring-progress"
import { useUser, useStreak, useTips } from "@/hooks/use-user"
import { useMeals } from "@/hooks/use-meals"
import { useDailyMetrics } from "@/hooks/use-daily-metrics"
import { useRecommendations } from "@/hooks/use-recommendations"
import { useWorkouts } from "@/hooks/use-workouts"
import type { Tab } from "@/components/app-shell"
import { cn } from "@/lib/utils"

export function DashboardScreen({
  onNavigate,
  onOpenSettings,
}: {
  onNavigate: (tab: Tab) => void
  onOpenSettings: () => void
}) {
  const { user } = useUser()
  const streak = useStreak()
  const tips = useTips()
  const { calories } = useMeals()
  const { todayGoals, incrementWater, incrementSteps } = useDailyMetrics()
  const { recommendations } = useRecommendations()
  const { todaysPlan } = useWorkouts()

  const calPct = Math.round((calories.current / calories.target) * 100)

  const metricCards = [
    {
      label: "Water",
      icon: Droplets,
      value: `${todayGoals.water.current}L`,
      target: `${todayGoals.water.target}L`,
      pct: Math.round((todayGoals.water.current / todayGoals.water.target) * 100),
      color: "text-[oklch(0.58_0.13_230)]",
      onTap: () => incrementWater(0.25),
    },
    {
      label: "Active",
      icon: Timer,
      value: `${todayGoals.activeMinutes.current}m`,
      target: `${todayGoals.activeMinutes.target}m`,
      pct: Math.round((todayGoals.activeMinutes.current / todayGoals.activeMinutes.target) * 100),
      color: "text-accent",
      onTap: undefined,
    },
    {
      label: "Steps",
      icon: Footprints,
      value: todayGoals.steps.current.toLocaleString(),
      target: todayGoals.steps.target.toLocaleString(),
      pct: Math.round((todayGoals.steps.current / todayGoals.steps.target) * 100),
      color: "text-primary",
      onTap: () => incrementSteps(1000),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <p className="text-sm text-muted-foreground">Good morning,</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{user.name.split(" ")[0]}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="gap-1 bg-accent/15 text-accent">
            <Flame className="size-3.5" aria-hidden />
            {streak} day streak
          </Badge>
          <button type="button" onClick={onOpenSettings} aria-label="Open settings">
            <Avatar className="size-10 border border-border">
              <AvatarFallback className="bg-primary/15 text-sm font-semibold text-foreground">
                {user.initials}
              </AvatarFallback>
            </Avatar>
          </button>
        </div>
      </header>

      <section className="px-5">
        <Card className="flex flex-row items-center gap-5 border-0 bg-foreground p-5 text-background">
          <RingProgress
            value={calPct}
            size={104}
            strokeWidth={9}
            trackClassName="text-background/20"
            indicatorClassName="text-primary"
          >
            <span className="text-2xl font-bold leading-none">{calPct}%</span>
            <span className="mt-0.5 text-[10px] uppercase tracking-wide text-background/60">of goal</span>
          </RingProgress>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide text-background/60">Calories today</p>
            <p className="mt-1 text-3xl font-bold">
              {calories.current.toLocaleString()}
              <span className="text-base font-medium text-background/60">
                {" / "}
                {calories.target.toLocaleString()}
              </span>
            </p>
            <p className="mt-2 text-sm text-background/70">
              {Math.max(0, calories.target - calories.current).toLocaleString()} kcal remaining
            </p>
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-3 gap-3 px-5">
        {metricCards.map((m) => {
          const Icon = m.icon
          const Wrapper = m.onTap ? "button" : "div"
          return (
            <Wrapper
              key={m.label}
              type={m.onTap ? "button" : undefined}
              onClick={m.onTap}
              className={cn(m.onTap && "text-left")}
            >
              <Card className={cn("gap-0 p-3", m.onTap && "transition-colors hover:border-primary")}>
                <Icon className={cn("size-5", m.color)} aria-hidden />
                <p className="mt-3 text-lg font-bold leading-none text-foreground">{m.value}</p>
                <p className="text-xs text-muted-foreground">of {m.target}</p>
                <Progress value={m.pct} className="mt-3 h-1.5" />
              </Card>
            </Wrapper>
          )
        })}
      </section>

      {todaysPlan ? (
        <section className="px-5">
          <button
            type="button"
            onClick={() => onNavigate("workouts")}
            className="w-full text-left"
          >
            <Card className="flex flex-row items-center gap-4 p-4 transition-colors hover:border-primary">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Sparkles className="size-6" aria-hidden />
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-primary/15 text-foreground">
                    Today&apos;s session
                  </Badge>
                </div>
                <p className="mt-1.5 font-semibold text-foreground">{todaysPlan.title}</p>
                <p className="text-sm text-muted-foreground">{todaysPlan.focus}</p>
              </div>
              <ArrowRight className="size-5 text-muted-foreground" aria-hidden />
            </Card>
          </button>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-5">
          <h2 className="text-lg font-semibold text-foreground">Recommended for you</h2>
          <button
            type="button"
            onClick={() => onNavigate("workouts")}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            See all
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto px-5 pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {recommendations.map((r) => (
            <Card key={r.id} className="w-60 shrink-0 gap-2 p-4 lg:w-auto">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="bg-accent/15 text-accent">
                  {r.tag}
                </Badge>
                <span className="text-xs font-medium text-muted-foreground">{r.duration}</span>
              </div>
              <p className="mt-1 font-semibold text-foreground">{r.title}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{r.reason}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="px-5">
        <Card className="flex flex-row items-start gap-3 border-accent/30 bg-accent/5 p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
            <Lightbulb className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Daily tip</p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{tips[1]}</p>
          </div>
          <ChevronRight className="ml-auto size-5 shrink-0 text-muted-foreground" aria-hidden />
        </Card>
      </section>
    </div>
  )
}
