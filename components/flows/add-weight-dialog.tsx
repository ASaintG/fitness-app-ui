"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useProgress } from "@/hooks/use-progress"
import { getTodayDateString } from "@/lib/data/calculations"

type AddWeightDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddWeightDialog({ open, onOpenChange }: AddWeightDialogProps) {
  const { addWeight, bodyComposition } = useProgress()
  const [weight, setWeight] = useState(String(bodyComposition.weight))
  const [date, setDate] = useState(getTodayDateString())

  function handleSubmit() {
    const w = parseFloat(weight)
    if (!w || w <= 0) {
      toast.error("Enter a valid weight")
      return
    }
    addWeight(w, date)
    toast.success("Weight recorded")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log weight</DialogTitle>
          <DialogDescription>Track your progress over time.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="log-weight">Weight (kg)</Label>
            <Input
              id="log-weight"
              type="number"
              min="30"
              max="300"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="log-date">Date</Label>
            <Input
              id="log-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
