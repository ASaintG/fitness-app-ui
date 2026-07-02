"use client"

import { useState } from "react"
import { AppNav } from "@/components/app-nav"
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

export function AppShell() {
  const { onboardingComplete } = useUser()
  const { activeWorkout } = useWorkouts()
  const [tab, setTab] = useState<Tab>("home")
  const [overlay, setOverlay] = useState<Overlay>(null)

  if (!onboardingComplete) {
    return <OnboardingFlow />
  }

  const showActiveWorkout = overlay === "activeWorkout" || activeWorkout !== null
  const hideNav = showActiveWorkout || overlay === "settings"

  return (
    <div className="flex min-h-svh w-full bg-background">
      {!hideNav ? (
        <div className="hidden lg:block">
          <AppNav tab={tab} onTabChange={setTab} variant="sidebar" />
        </div>
      ) : null}

      <div className="flex min-h-svh flex-1 flex-col">
        <main className="mx-auto w-full max-w-lg flex-1 pb-24 lg:max-w-4xl lg:px-6 lg:pb-8">
          {tab === "home" && (
            <DashboardScreen onNavigate={setTab} onOpenSettings={() => setOverlay("settings")} />
          )}
          {tab === "workouts" && (
            <WorkoutsScreen onStartWorkout={() => setOverlay("activeWorkout")} />
          )}
          {tab === "nutrition" && <NutritionScreen />}
          {tab === "progress" && <ProgressScreen />}
        </main>

        {!hideNav ? <AppNav tab={tab} onTabChange={setTab} variant="bottom" /> : null}
      </div>

      {showActiveWorkout ? (
        <ActiveWorkoutScreen onClose={() => setOverlay(null)} />
      ) : null}

      {overlay === "settings" ? (
        <SettingsScreen onClose={() => setOverlay(null)} />
      ) : null}
    </div>
  )
}
