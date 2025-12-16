"use client"

import * as React from "react"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
  onRefresh?: () => void
}

export function Header({ title, subtitle, actions, onRefresh }: HeaderProps) {
  return (
    <header className="h-14 border-b border-border bg-card/50 backdrop-blur-sm flex items-center justify-between px-6">
      <div>
        <h1 className="text-sm font-bold uppercase tracking-wider">{title}</h1>
        {subtitle && (
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
            {subtitle}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {onRefresh && (
          <Button variant="ghost" size="icon-sm" onClick={onRefresh}>
            <RefreshCw className="size-4" />
          </Button>
        )}
        {actions}
      </div>
    </header>
  )
}
