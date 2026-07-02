"use client"

import { useEffect, useState } from "react"
import { useFitnessStore } from "@/lib/store/fitness-store"

export function FitnessProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const unsub = useFitnessStore.persist.onFinishHydration(() => {
      setHydrated(true)
    })
    setHydrated(useFitnessStore.persist.hasHydrated())
    return unsub
  }, [])

  if (!hydrated) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <div className="size-8 animate-pulse rounded-full bg-primary/30" />
      </div>
    )
  }

  return <>{children}</>
}
