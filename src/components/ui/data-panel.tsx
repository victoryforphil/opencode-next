"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface DataPanelProps extends React.ComponentProps<"div"> {
  title: string
  subtitle?: string
}

function DataPanel({ title, subtitle, className, children, ...props }: DataPanelProps) {
  return (
    <div
      data-slot="data-panel"
      className={cn(
        "backdrop-blur-md bg-black/80 text-white/90 border border-white/10 font-mono",
        className
      )}
      {...props}
    >
      <div className="border-b border-white/10 px-4 py-2 bg-white/5 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-widest font-medium text-white/70">
          {title}
        </span>
        {subtitle && (
          <span className="text-[9px] uppercase tracking-wider text-white/40">
            {subtitle}
          </span>
        )}
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

interface DataRowProps extends React.ComponentProps<"div"> {
  label: string
  value: React.ReactNode
  valueClassName?: string
}

function DataRow({ label, value, valueClassName, className, ...props }: DataRowProps) {
  return (
    <div
      data-slot="data-row"
      className={cn("flex items-center justify-between py-1", className)}
      {...props}
    >
      <span className="text-[10px] uppercase tracking-wider text-white/50">{label}</span>
      <span className={cn("text-xs font-medium", valueClassName)}>{value}</span>
    </div>
  )
}

interface DataGridProps extends React.ComponentProps<"div"> {
  columns?: number
}

function DataGrid({ columns = 4, className, children, ...props }: DataGridProps) {
  return (
    <div
      data-slot="data-grid"
      className={cn(
        "grid divide-x divide-white/10",
        columns === 2 && "grid-cols-2",
        columns === 3 && "grid-cols-3",
        columns === 4 && "grid-cols-4",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface DataCellProps extends React.ComponentProps<"div"> {
  label: string
  value: React.ReactNode
  valueClassName?: string
}

function DataCell({ label, value, valueClassName, className, ...props }: DataCellProps) {
  return (
    <div
      data-slot="data-cell"
      className={cn("px-3 py-2 text-center", className)}
      {...props}
    >
      <div className={cn("text-sm font-bold tabular-nums", valueClassName)}>{value}</div>
      <div className="text-[9px] uppercase tracking-widest text-white/40 mt-0.5">{label}</div>
    </div>
  )
}

export { DataPanel, DataRow, DataGrid, DataCell }
