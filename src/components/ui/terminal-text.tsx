"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface TerminalTextProps extends React.ComponentProps<"span"> {
  children: React.ReactNode
}

function TerminalText({ className, children, ...props }: TerminalTextProps) {
  return (
    <span
      data-slot="terminal-text"
      className={cn("font-mono uppercase tracking-widest", className)}
      {...props}
    >
      {children}
    </span>
  )
}

interface TerminalLineProps extends React.ComponentProps<"div"> {
  prefix?: string
  children: React.ReactNode
  blinkCursor?: boolean
}

function TerminalLine({
  prefix = ">",
  blinkCursor = false,
  className,
  children,
  ...props
}: TerminalLineProps) {
  return (
    <div
      data-slot="terminal-line"
      className={cn("font-mono text-sm flex items-center gap-2", className)}
      {...props}
    >
      <span className="text-cyber">{prefix}</span>
      <span>{children}</span>
      {blinkCursor && <span className="animate-blink text-cyber">_</span>}
    </div>
  )
}

interface TerminalBlockProps extends React.ComponentProps<"div"> {
  title?: string
  children: React.ReactNode
}

function TerminalBlock({ title, className, children, ...props }: TerminalBlockProps) {
  return (
    <div
      data-slot="terminal-block"
      className={cn(
        "bg-black/50 border border-border font-mono text-sm p-4",
        className
      )}
      {...props}
    >
      {title && (
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3 pb-2 border-b border-border">
          {title}
        </div>
      )}
      <div className="space-y-1">{children}</div>
    </div>
  )
}

export { TerminalText, TerminalLine, TerminalBlock }
