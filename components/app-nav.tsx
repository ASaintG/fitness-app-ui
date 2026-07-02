"use client"

import type { LucideIcon } from "lucide-react"
import { Home, Dumbbell, Utensils, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Tab } from "@/components/app-shell"

export const navItems: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "workouts", label: "Workouts", icon: Dumbbell },
  { id: "nutrition", label: "Nutrition", icon: Utensils },
  { id: "progress", label: "Progress", icon: TrendingUp },
]

type AppNavProps = {
  tab: Tab
  onTabChange: (tab: Tab) => void
  variant: "bottom" | "sidebar"
}

export function AppNav({ tab, onTabChange, variant }: AppNavProps) {
  if (variant === "sidebar") {
    return (
      <nav aria-label="Primary" className="flex h-full w-60 flex-col border-r border-border bg-card px-3 py-6">
        <div className="mb-8 px-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Pulse</p>
          <p className="text-lg font-bold text-foreground">Fitness</p>
        </div>
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = tab === item.id
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden />
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    )
  }

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-lg lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg items-center justify-around">
        {navItems.map((item) => {
          const active = tab === item.id
          const Icon = item.icon
          return (
            <li key={item.id} className="flex-1">
              <button
                type="button"
                onClick={() => onTabChange(item.id)}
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
  )
}
