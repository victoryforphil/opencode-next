"use client"

import * as React from "react"
import { useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface DataPanelProps extends React.ComponentProps<"div"> {
  title: string
  subtitle?: string
  collapsible?: boolean
  defaultExpanded?: boolean
}

function DataPanel({ 
  title, 
  subtitle, 
  collapsible = true, 
  defaultExpanded = true, 
  className, 
  children, 
  ...props 
}: DataPanelProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  return (
    <div
      data-slot="data-panel"
      className={cn(
        "backdrop-blur-md border font-mono",
        "bg-slate-100 text-slate-800 border-slate-300",
        "dark:bg-black/80 dark:text-white/90 dark:border-white/10",
        className
      )}
      {...props}
    >
      {collapsible ? (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full border-b px-4 py-2.5 flex items-center justify-between border-slate-300 bg-slate-200/50 dark:border-white/10 dark:bg-white/5 hover:bg-slate-300/50 dark:hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-2">
            {isExpanded ? (
              <ChevronDown className="size-3 text-slate-500 dark:text-white/50" />
            ) : (
              <ChevronRight className="size-3 text-slate-500 dark:text-white/50" />
            )}
            <span className="text-xs uppercase tracking-widest font-medium text-slate-600 dark:text-white/70">
              {title}
            </span>
          </div>
          {subtitle && (
            <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-white/40">
              {subtitle}
            </span>
          )}
        </button>
      ) : (
        <div className="border-b px-5 py-3 flex items-center justify-between border-slate-300 bg-slate-200/50 dark:border-white/10 dark:bg-white/5">
          <span className="text-xs uppercase tracking-widest font-medium text-slate-600 dark:text-white/70">
            {title}
          </span>
          {subtitle && (
            <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-white/40">
              {subtitle}
            </span>
          )}
        </div>
      )}
      {isExpanded && <div className="p-4">{children}</div>}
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
      className={cn("flex items-center justify-between py-2", className)}
      {...props}
    >
      <span className="text-xs uppercase tracking-wider text-slate-500 dark:text-white/50">{label}</span>
      <span className={cn("text-sm font-medium", valueClassName)}>{value}</span>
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
        "grid divide-x divide-slate-300 dark:divide-white/10",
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
      className={cn("px-4 py-3 text-center", className)}
      {...props}
    >
      <div className={cn("text-lg font-bold tabular-nums", valueClassName)}>{value}</div>
      <div className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-white/40 mt-1">{label}</div>
    </div>
  )
}

export { DataPanel, DataRow, DataGrid, DataCell }
