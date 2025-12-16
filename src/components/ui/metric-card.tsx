"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface MetricCardProps extends React.ComponentProps<"div"> {
  label: string
  value: React.ReactNode
  subValue?: React.ReactNode
  icon?: React.ReactNode
  trend?: "up" | "down" | "neutral"
}

function MetricCard({
  label,
  value,
  subValue,
  icon,
  trend,
  className,
  ...props
}: MetricCardProps) {
  return (
    <div
      data-slot="metric-card"
      className={cn(
        "bg-card border border-border p-4 hover-border-glow transition-all",
        className
      )}
      {...props}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
            {label}
          </div>
          <div className="text-2xl font-bold terminal-text tabular-nums">{value}</div>
          {subValue && (
            <div
              className={cn(
                "text-xs mt-1",
                trend === "up" && "text-cyber",
                trend === "down" && "text-destructive",
                trend === "neutral" && "text-muted-foreground"
              )}
            >
              {subValue}
            </div>
          )}
        </div>
        {icon && (
          <div className="w-10 h-10 border border-border flex items-center justify-center text-muted-foreground">
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

interface MetricRowProps extends React.ComponentProps<"div"> {
  items: Array<{
    label: string
    value: React.ReactNode
    className?: string
  }>
}

function MetricRow({ items, className, ...props }: MetricRowProps) {
  return (
    <div
      data-slot="metric-row"
      className={cn("flex items-center gap-8", className)}
      {...props}
    >
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <div>
            <div className="text-2xl font-bold terminal-text">{item.value}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
              {item.label}
            </div>
          </div>
          {index < items.length - 1 && <div className="w-px h-12 bg-border" />}
        </React.Fragment>
      ))}
    </div>
  )
}

export { MetricCard, MetricRow }
