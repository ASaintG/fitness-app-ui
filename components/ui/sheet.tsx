"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type SheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}

function Sheet({ open, onOpenChange, children }: SheetProps) {
  if (!open) return null

  return (
    <div data-slot="sheet" className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close sheet"
        className="absolute inset-0 bg-black/50 animate-in fade-in-0"
        onClick={() => onOpenChange(false)}
      />
      {children}
    </div>
  )
}

type SheetContentProps = {
  className?: string
  children: React.ReactNode
  onClose?: () => void
  /** bottom = mobile sheet; responsive = bottom on mobile, centered dialog on md+ */
  variant?: "bottom" | "responsive"
  /** default = narrow sheet; wide = large centered dialog for detail views */
  size?: "default" | "wide"
}

function SheetContent({
  className,
  children,
  onClose,
  variant = "bottom",
  size = "default",
}: SheetContentProps) {
  const isResponsive = variant === "responsive"
  const isWide = size === "wide"

  return (
    <div
      data-slot="sheet-content"
      className={cn(
        "z-50 flex flex-col bg-card shadow-lg ring-1 ring-foreground/10",
        isResponsive
          ? cn(
              "absolute inset-x-0 bottom-0 mx-auto max-h-[90vh] w-full max-w-lg animate-in rounded-t-2xl p-6 slide-in-from-bottom duration-300",
              isWide
                ? "md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[88vh] md:w-[60vw] md:max-w-none md:-translate-x-1/2 md:-translate-y-1/2 md:animate-in md:fade-in-0 md:zoom-in-95 md:rounded-2xl md:slide-in-from-bottom-0 md:p-8"
                : "md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[85vh] md:w-[min(92vw,56rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:animate-in md:fade-in-0 md:zoom-in-95 md:rounded-2xl md:slide-in-from-bottom-0",
            )
          : "absolute inset-x-0 bottom-0 mx-auto max-h-[90vh] w-full max-w-md animate-in rounded-t-2xl p-6 slide-in-from-bottom duration-300",
        className,
      )}
    >
      <div className={cn("mx-auto mb-4 h-1 w-10 shrink-0 rounded-full bg-muted", isResponsive && "md:hidden")} />
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-md opacity-70 hover:opacity-100"
          aria-label="Close"
        >
          <XIcon className="size-4" />
        </button>
      ) : null}
      {children}
    </div>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("mb-4 flex flex-col gap-1.5 pr-8", className)} {...props} />
}

function SheetTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 data-slot="sheet-title" className={cn("text-lg font-semibold", className)} {...props} />
}

function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="sheet-description" className={cn("text-sm text-muted-foreground", className)} {...props} />
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-6 flex flex-col gap-2", className)} {...props} />
}

export { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle }
