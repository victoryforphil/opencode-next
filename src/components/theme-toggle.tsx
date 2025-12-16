"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Sun, Moon, Monitor } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon-sm">
        <Monitor className="size-4" />
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-1 border border-border p-1">
      <Button
        variant={theme === "light" ? "secondary" : "ghost"}
        size="icon-sm"
        onClick={() => setTheme("light")}
        title="Light mode"
      >
        <Sun className="size-4" />
      </Button>
      <Button
        variant={theme === "dark" ? "secondary" : "ghost"}
        size="icon-sm"
        onClick={() => setTheme("dark")}
        title="Dark mode"
      >
        <Moon className="size-4" />
      </Button>
      <Button
        variant={theme === "system" ? "secondary" : "ghost"}
        size="icon-sm"
        onClick={() => setTheme("system")}
        title="System preference"
      >
        <Monitor className="size-4" />
      </Button>
    </div>
  )
}
