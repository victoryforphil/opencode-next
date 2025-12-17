"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface CollapsibleSectionProps {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
  storageKey?: string
  className?: string
  headerClassName?: string
}

export function CollapsibleSection({
  title,
  children,
  defaultOpen = true,
  storageKey,
  className,
  headerClassName,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  // Load from localStorage on mount
  useEffect(() => {
    if (storageKey) {
      const stored = localStorage.getItem(`section-${storageKey}`)
      if (stored !== null) {
        setIsOpen(stored === "true")
      }
    }
  }, [storageKey])

  const toggle = () => {
    const newState = !isOpen
    setIsOpen(newState)
    if (storageKey) {
      localStorage.setItem(`section-${storageKey}`, String(newState))
    }
  }

  return (
    <div className={className}>
      <button
        onClick={toggle}
        className={cn(
          "w-full flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors",
          headerClassName
        )}
      >
        {isOpen ? (
          <ChevronDown className="size-3" />
        ) : (
          <ChevronRight className="size-3" />
        )}
        {title}
      </button>
      {isOpen && <div className="mt-2">{children}</div>}
    </div>
  )
}
