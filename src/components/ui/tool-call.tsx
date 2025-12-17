"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight, Check, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface ToolCallProps {
  name: string
  icon: React.ReactNode
  input?: unknown
  output?: unknown
  status?: "pending" | "success" | "error"
  className?: string
}

export function ToolCall({ name, icon, input, output, status = "success", className }: ToolCallProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return ""
    if (typeof value === "string") return value
    try {
      return JSON.stringify(value, null, 2)
    } catch {
      return String(value)
    }
  }

  const inputStr = formatValue(input)
  const outputStr = formatValue(output)
  const hasContent = inputStr || outputStr

  // Get summary for collapsed view
  const getSummary = (): string => {
    if (!input) return ""
    if (typeof input === "object" && input !== null) {
      const obj = input as Record<string, unknown>
      // Common patterns
      if (obj.filePath) return String(obj.filePath)
      if (obj.command) return String(obj.command).slice(0, 50)
      if (obj.pattern) return String(obj.pattern)
      if (obj.query) return String(obj.query).slice(0, 50)
      if (obj.url) return String(obj.url).slice(0, 50)
      if (obj.path) return String(obj.path)
      // First string value
      const firstValue = Object.values(obj).find((v) => typeof v === "string")
      if (firstValue) return String(firstValue).slice(0, 50)
    }
    return inputStr.slice(0, 50)
  }

  const summary = getSummary()

  return (
    <div
      className={cn(
        "border border-border bg-muted/30 font-mono text-[10px] md:text-xs",
        className
      )}
    >
      {/* Header - always visible */}
      <button
        onClick={() => hasContent && setIsExpanded(!isExpanded)}
        className={cn(
          "w-full flex items-center gap-2 px-2 md:px-3 py-1.5 md:py-2 text-left",
          hasContent && "hover:bg-muted/50 cursor-pointer"
        )}
        disabled={!hasContent}
      >
        {/* Expand/collapse icon */}
        {hasContent ? (
          isExpanded ? (
            <ChevronDown className="size-3 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="size-3 text-muted-foreground shrink-0" />
          )
        ) : (
          <div className="size-3 shrink-0" />
        )}

        {/* Tool icon */}
        <span className="text-muted-foreground shrink-0">{icon}</span>

        {/* Tool name */}
        <span className="uppercase tracking-wider text-foreground/80 shrink-0">
          {name}
        </span>

        {/* Summary (when collapsed) */}
        {!isExpanded && summary && (
          <span className="text-muted-foreground truncate flex-1 ml-1">
            {summary}
            {summary.length >= 50 && "..."}
          </span>
        )}

        {/* Status indicator */}
        <span className="ml-auto shrink-0">
          {status === "pending" && (
            <Loader2 className="size-3 animate-spin text-muted-foreground" />
          )}
          {status === "success" && (
            <Check className="size-3 text-primary" />
          )}
          {status === "error" && (
            <X className="size-3 text-destructive" />
          )}
        </span>
      </button>

      {/* Expanded content */}
      {isExpanded && hasContent && (
        <div className="border-t border-border px-2 md:px-3 py-2 space-y-2">
          {inputStr && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">
                Input
              </div>
              <pre className="text-[10px] md:text-[11px] text-foreground/70 overflow-x-auto whitespace-pre-wrap break-all max-h-[200px] overflow-y-auto">
                {inputStr.length > 1000 ? inputStr.slice(0, 1000) + "\n..." : inputStr}
              </pre>
            </div>
          )}
          {outputStr && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-1">
                Output
              </div>
              <pre className="text-[10px] md:text-[11px] text-foreground/70 overflow-x-auto whitespace-pre-wrap break-all max-h-[200px] overflow-y-auto">
                {outputStr.length > 1000 ? outputStr.slice(0, 1000) + "\n..." : outputStr}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

interface SubtaskCallProps {
  agent: string
  description?: string
  prompt?: string
  status?: "pending" | "success" | "error"
  className?: string
}

export function SubtaskCall({ agent, description, prompt, status = "success", className }: SubtaskCallProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const hasDetails = !!prompt

  return (
    <div
      className={cn(
        "border border-white/20 bg-white/5 font-mono text-[10px] md:text-xs",
        className
      )}
    >
      {/* Header - always visible */}
      <button
        onClick={() => hasDetails && setIsExpanded(!isExpanded)}
        className={cn(
          "w-full flex items-center gap-2 px-2 md:px-3 py-1.5 md:py-2 text-left",
          hasDetails && "hover:bg-white/10 cursor-pointer"
        )}
        disabled={!hasDetails}
      >
        {/* Expand/collapse icon */}
        {hasDetails ? (
          isExpanded ? (
            <ChevronDown className="size-3 text-white/40 shrink-0" />
          ) : (
            <ChevronRight className="size-3 text-white/40 shrink-0" />
          )
        ) : (
          <div className="size-3 shrink-0" />
        )}

        {/* Bot icon */}
        <span className="text-white/50 shrink-0">
          <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <circle cx="12" cy="5" r="3" />
            <path d="M12 8v3" />
            <circle cx="8" cy="16" r="1" fill="currentColor" />
            <circle cx="16" cy="16" r="1" fill="currentColor" />
          </svg>
        </span>

        {/* Label and agent name */}
        <span className="uppercase tracking-wider text-white/50 shrink-0">Sub-Agent:</span>
        <span className="text-white/80 shrink-0">{agent}</span>

        {/* Description (when collapsed) */}
        {!isExpanded && description && (
          <span className="text-white/40 truncate flex-1 ml-1">
            {description.slice(0, 60)}
            {description.length > 60 && "..."}
          </span>
        )}

        {/* Status indicator */}
        <span className="ml-auto shrink-0">
          {status === "pending" && (
            <Loader2 className="size-3 animate-spin text-white/40" />
          )}
          {status === "success" && (
            <Check className="size-3 text-white/60" />
          )}
          {status === "error" && (
            <X className="size-3 text-destructive" />
          )}
        </span>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="border-t border-white/10 px-2 md:px-3 py-2 space-y-2">
          {description && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-white/40 mb-1">
                Description
              </div>
              <p className="text-[10px] md:text-[11px] text-white/70">
                {description}
              </p>
            </div>
          )}
          {prompt && (
            <div>
              <div className="text-[9px] uppercase tracking-wider text-white/40 mb-1">
                Prompt
              </div>
              <pre className="text-[10px] md:text-[11px] text-white/60 overflow-x-auto whitespace-pre-wrap break-all max-h-[200px] overflow-y-auto">
                {prompt.length > 1000 ? prompt.slice(0, 1000) + "\n..." : prompt}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
