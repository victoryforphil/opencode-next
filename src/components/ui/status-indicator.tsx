"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const statusIndicatorVariants = cva(
  "inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-medium",
  {
    variants: {
      status: {
        idle: "text-muted-foreground",
        busy: "text-cyber",
        error: "text-destructive",
        pending: "text-warning",
        success: "text-cyber",
      },
    },
    defaultVariants: {
      status: "idle",
    },
  }
)

interface StatusIndicatorProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof statusIndicatorVariants> {
  showDot?: boolean
  pulse?: boolean
}

function StatusIndicator({
  status,
  showDot = true,
  pulse = false,
  className,
  children,
  ...props
}: StatusIndicatorProps) {
  return (
    <div
      data-slot="status-indicator"
      className={cn(statusIndicatorVariants({ status }), className)}
      {...props}
    >
      {showDot && (
        <span
          className={cn(
            "size-1.5 rounded-full",
            status === "idle" && "bg-muted-foreground",
            status === "busy" && "bg-cyber",
            status === "error" && "bg-destructive",
            status === "pending" && "bg-warning",
            status === "success" && "bg-cyber",
            pulse && "animate-pulse"
          )}
        />
      )}
      {children}
    </div>
  )
}

export { StatusIndicator, statusIndicatorVariants }
