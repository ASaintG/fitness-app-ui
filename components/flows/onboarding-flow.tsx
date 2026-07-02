"use client"

import { useState } from "react"
import { ArrowRight, Dumbbell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useUser } from "@/hooks/use-user"
import type { FitnessGoal } from "@/lib/types/fitness"
import { cn } from "@/lib/utils"

const goals: FitnessGoal[] = ["Weight Loss", "Muscle Gain", "Maintenance"]

export function OnboardingFlow() {
  const { completeOnboarding } = useUser()
  const [step, setStep] = useState(0)
  const [name, setName] = useState("")
  const [weight, setWeight] = useState("75")
  const [height, setHeight] = useState("175")
  const [goal, setGoal] = useState<FitnessGoal>("Muscle Gain")

  function handleFinish() {
    if (!name.trim()) return
    completeOnboarding(name.trim(), parseFloat(weight), parseFloat(height), goal)
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-lg flex-col bg-background px-5 py-8 lg:max-w-xl lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Dumbbell className="size-6" />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Welcome to</p>
          <h1 className="text-2xl font-bold text-foreground">Pulse</h1>
        </div>
      </div>

      <div className="mb-6 flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={cn("h-1 flex-1 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-muted")}
          />
        ))}
      </div>

      {step === 0 ? (
        <Card className="flex flex-1 flex-col gap-4 p-5">
          <div>
            <h2 className="text-xl font-semibold text-foreground">What should we call you?</h2>
            <p className="mt-1 text-sm text-muted-foreground">We&apos;ll personalize your dashboard.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Your name</Label>
            <Input
              id="name"
              placeholder="Jordan Reyes"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <Button className="mt-auto w-full" disabled={!name.trim()} onClick={() => setStep(1)}>
            Continue
            <ArrowRight className="size-4" />
          </Button>
        </Card>
      ) : null}

      {step === 1 ? (
        <Card className="flex flex-1 flex-col gap-4 p-5">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Your measurements</h2>
            <p className="mt-1 text-sm text-muted-foreground">Used to calculate your daily targets.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                min="30"
                max="300"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                min="100"
                max="250"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-auto flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setStep(0)}>
              Back
            </Button>
            <Button className="flex-1" onClick={() => setStep(2)}>
              Continue
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card className="flex flex-1 flex-col gap-4 p-5">
          <div>
            <h2 className="text-xl font-semibold text-foreground">What&apos;s your goal?</h2>
            <p className="mt-1 text-sm text-muted-foreground">We&apos;ll adjust calories and macros.</p>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Primary goal</Label>
            <Select value={goal} onValueChange={(v) => setGoal(v as FitnessGoal)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {goals.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-auto flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button className="flex-1" onClick={handleFinish}>
              Get started
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
