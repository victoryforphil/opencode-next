"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, PanelLeftClose, PanelRightClose } from "lucide-react"

interface ResizablePanelProps {
  children: React.ReactNode
  side: "left" | "right"
  defaultWidth?: number
  minWidth?: number
  maxWidth?: number
  collapsedWidth?: number
  storageKey?: string
  className?: string
  collapsible?: boolean
  defaultCollapsed?: boolean
}

export function ResizablePanel({
  children,
  side,
  defaultWidth = 288,
  minWidth = 200,
  maxWidth = 500,
  collapsedWidth = 0,
  storageKey,
  className,
  collapsible = true,
  defaultCollapsed = false,
}: ResizablePanelProps) {
  const [width, setWidth] = useState(defaultWidth)
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed)
  const [isResizing, setIsResizing] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  // Load persisted state
  useEffect(() => {
    if (storageKey) {
      const storedWidth = localStorage.getItem(`panel-${storageKey}-width`)
      const storedCollapsed = localStorage.getItem(`panel-${storageKey}-collapsed`)
      
      if (storedWidth) setWidth(parseInt(storedWidth, 10))
      if (storedCollapsed) setIsCollapsed(storedCollapsed === "true")
    }
  }, [storageKey])

  // Persist state
  const persistState = useCallback((newWidth: number, collapsed: boolean) => {
    if (storageKey) {
      localStorage.setItem(`panel-${storageKey}-width`, String(newWidth))
      localStorage.setItem(`panel-${storageKey}-collapsed`, String(collapsed))
    }
  }, [storageKey])

  const handleToggleCollapse = () => {
    const newCollapsed = !isCollapsed
    setIsCollapsed(newCollapsed)
    persistState(width, newCollapsed)
  }

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }, [])

  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      if (!panelRef.current) return
      
      let newWidth: number
      if (side === "left") {
        newWidth = e.clientX
      } else {
        newWidth = window.innerWidth - e.clientX
      }
      
      newWidth = Math.min(Math.max(minWidth, newWidth), maxWidth)
      setWidth(newWidth)
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      persistState(width, isCollapsed)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
    }
  }, [isResizing, side, minWidth, maxWidth, width, isCollapsed, persistState])

  const currentWidth = isCollapsed ? collapsedWidth : width

  // Fully collapsed - show expand button
  if (isCollapsed && collapsedWidth === 0) {
    return (
      <div className={cn("relative", className)}>
        <button
          onClick={handleToggleCollapse}
          className={cn(
            "absolute top-2 p-1.5 bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors z-10",
            side === "left" ? "left-2" : "right-2"
          )}
          title={`Expand ${side} panel`}
        >
          {side === "left" ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
        </button>
      </div>
    )
  }

  return (
    <div
      ref={panelRef}
      className={cn("relative flex-shrink-0 hidden lg:block", className)}
      style={{ width: `${currentWidth}px` }}
    >
      {/* Resize handle */}
      <div
        onMouseDown={startResize}
        className={cn(
          "absolute top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/30 transition-colors z-10",
          side === "left" ? "right-0" : "left-0",
          isResizing && "bg-primary/50"
        )}
      />

      {/* Collapse button */}
      {collapsible && (
        <button
          onClick={handleToggleCollapse}
          className={cn(
            "absolute top-2 p-1 text-muted-foreground hover:text-foreground transition-colors z-10",
            side === "left" ? "right-2" : "left-2"
          )}
          title={`Collapse ${side} panel`}
        >
          {side === "left" ? (
            <PanelLeftClose className="size-4" />
          ) : (
            <PanelRightClose className="size-4" />
          )}
        </button>
      )}

      {/* Content */}
      <div className="h-full overflow-hidden">
        {children}
      </div>
    </div>
  )
}
