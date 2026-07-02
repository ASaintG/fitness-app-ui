"use client"

import { useRef, useState } from "react"
import { Download, Upload, RotateCcw, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScreenHeader } from "@/components/screen-header"
import { useUser } from "@/hooks/use-user"
import { useFitnessStore } from "@/lib/store/fitness-store"
import type { AppState, FitnessGoal } from "@/lib/types/fitness"
import { buildUserTargets } from "@/lib/data/calculations"

const goals: FitnessGoal[] = ["Weight Loss", "Muscle Gain", "Maintenance"]

type SettingsScreenProps = {
  onClose: () => void
}

export function SettingsScreen({ onClose }: SettingsScreenProps) {
  const { user, setUser, setGoal } = useUser()
  const resetToSeed = useFitnessStore((s) => s.resetToSeed)
  const exportState = useFitnessStore((s) => s.exportState)
  const importState = useFitnessStore((s) => s.importState)

  const [name, setName] = useState(user.name)
  const [weight, setWeight] = useState(String(user.weight))
  const [height, setHeight] = useState(String(user.height))
  const [goal, setGoalLocal] = useState<FitnessGoal>(user.goal)
  const [calorieTarget, setCalorieTarget] = useState(String(user.calorieTarget))
  const [proteinTarget, setProteinTarget] = useState(String(user.proteinTarget))
  const [resetOpen, setResetOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleSave() {
    const w = parseFloat(weight)
    const h = parseFloat(height)
    const cal = parseInt(calorieTarget, 10)
    const protein = parseInt(proteinTarget, 10)

    if (!name.trim() || !w || !h) {
      toast.error("Please fill in all required fields")
      return
    }

    const base = buildUserTargets(name.trim(), w, h, goal)
    setUser({
      name: name.trim(),
      weight: w,
      height: h,
      goal,
      calorieTarget: cal || base.calorieTarget,
      proteinTarget: protein || base.proteinTarget,
      carbsTarget: base.carbsTarget,
      fatTarget: base.fatTarget,
      initials: name.trim().split(" ").map((p) => p[0]?.toUpperCase()).join("").slice(0, 2),
    })
    setGoal(goal)
    toast.success("Profile updated")
  }

  function handleExport() {
    const data = exportState()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `pulse-fitness-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Data exported")
  }

  function handleImport(file: File) {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as Partial<AppState>
        importState(data)
        toast.success("Data imported")
        if (data.user) {
          setName(data.user.name)
          setWeight(String(data.user.weight))
          setHeight(String(data.user.height))
          setGoalLocal(data.user.goal)
        }
      } catch {
        toast.error("Invalid JSON file")
      }
    }
    reader.readAsText(file)
  }

  function handleReset() {
    resetToSeed()
    setResetOpen(false)
    toast.success("Demo data restored")
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] mx-auto flex w-full max-w-lg flex-col bg-background lg:max-w-2xl">
      <header className="flex items-center justify-between px-5 py-4">
        <ScreenHeader eyebrow="Account" title="Settings" />
        <button type="button" onClick={onClose} aria-label="Close settings">
          <X className="size-5 text-muted-foreground" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-5 pb-8">
        <Card className="mb-4 gap-4 p-4">
          <h2 className="font-semibold text-foreground">Profile</h2>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="settings-name">Name</Label>
              <Input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-weight">Weight (kg)</Label>
                <Input
                  id="settings-weight"
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="settings-height">Height (cm)</Label>
                <Input
                  id="settings-height"
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Goal</Label>
              <Select value={goal} onValueChange={(v) => setGoalLocal(v as FitnessGoal)}>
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
          </div>
        </Card>

        <Card className="mb-4 gap-4 p-4">
          <h2 className="font-semibold text-foreground">Daily targets</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="settings-cal">Calories</Label>
              <Input
                id="settings-cal"
                type="number"
                value={calorieTarget}
                onChange={(e) => setCalorieTarget(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="settings-protein">Protein (g)</Label>
              <Input
                id="settings-protein"
                type="number"
                value={proteinTarget}
                onChange={(e) => setProteinTarget(e.target.value)}
              />
            </div>
          </div>
          <Button onClick={handleSave} className="w-full">
            Save changes
          </Button>
        </Card>

        <Card className="gap-3 p-4">
          <h2 className="font-semibold text-foreground">Data</h2>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={handleExport}>
            <Download className="size-4" />
            Export data (JSON)
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="size-4" />
            Import data (JSON)
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleImport(file)
              e.target.value = ""
            }}
          />
          <Button
            variant="destructive"
            className="w-full justify-start gap-2"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw className="size-4" />
            Reset to demo data
          </Button>
        </Card>
      </div>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset to demo data?</DialogTitle>
            <DialogDescription>
              This will replace all your current data with the demo dataset. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
