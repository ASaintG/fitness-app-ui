"use client"

import { useState } from "react"
import { Home, Dumbbell, Utensils, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { DashboardScreen } from "@/components/screens/dashboard-screen"
import { ProgressScreen } from "@/components/screens/progress-screen"
import { NutritionScreen } from "@/components/screens/nutrition-screen"
import { WorkoutsScreen } from "@/components/screens/workouts-screen"
import { OnboardingFlow } from "@/components/flows/onboarding-flow"
import { ActiveWorkoutScreen } from "@/components/flows/active-workout-screen"
import { SettingsScreen } from "@/components/flows/settings-screen"
import { useUser } from "@/hooks/use-user"
import { useWorkouts } from "@/hooks/use-workouts"

export type Tab = "home" | "workouts" | "nutrition" | "progress"
export type Overlay = "settings" | "activeWorkout" | null

const navItems: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "workouts", label: "Workouts", icon: Dumbbell },
  { id: "nutrition", label: "Nutrition", icon: Utensils },
  { id: "progress", label: "Progress", icon: TrendingUp },
]

export function AppShell() {
  const { onboardingComplete } = useUser()
  const { activeWorkout } = useWorkouts()
  const [tab, setTab] = useState<Tab>("home")
  const [overlay, setOverlay] = useState<Overlay>(null)

  if (!onboardingComplete) {
    return <OnboardingFlow />
  }

  const showActiveWorkout = overlay === "activeWorkout" || activeWorkout !== null

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-md flex-col bg-background">
      <main className="flex-1 pb-24">
        {tab === "home" && (
          <DashboardScreen onNavigate={setTab} onOpenSettings={() => setOverlay("settings")} />
        )}
        {tab === "workouts" && (
          <WorkoutsScreen onStartWorkout={() => setOverlay("activeWorkout")} />
        )}
        {tab === "nutrition" && <NutritionScreen />}
        {tab === "progress" && <ProgressScreen />}
      </main>

      {!showActiveWorkout && overlay !== "settings" ? (
        <nav
          aria-label="Primary"
          className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md border-t border-border bg-card/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-lg"
        >
          <ul className="flex items-center justify-around">
            {navItems.map((item) => {
              const active = tab === item.id
              const Icon = item.icon
              return (
                <li key={item.id} className="flex-1">
                  <button
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex w-full flex-col items-center gap-1 rounded-xl py-2 text-xs font-medium transition-colors",
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-12 items-center justify-center rounded-full transition-colors",
                        active && "bg-primary text-primary-foreground",
                      )}
                    >
                      <Icon className="size-5" aria-hidden />
                    </span>
                    {item.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      ) : null}

      {showActiveWorkout ? (
        <ActiveWorkoutScreen onClose={() => setOverlay(null)} />
      ) : null}

      {overlay === "settings" ? (
        <SettingsScreen onClose={() => setOverlay(null)} />
      ) : null}
    </div>
  )
}
