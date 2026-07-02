import type { ReactNode } from "react"

export function ScreenHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string
  title: string
  action?: ReactNode
}) {
  return (
    <header className="flex items-end justify-between gap-3 px-5 pb-2 pt-6">
      <div>
        {eyebrow ? (
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{eyebrow}</p>
        ) : null}
        <h1 className="text-pretty text-2xl font-bold tracking-tight text-foreground">{title}</h1>
      </div>
      {action}
    </header>
  )
}
