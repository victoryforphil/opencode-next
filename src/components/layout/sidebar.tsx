"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  MessageSquare,
  Bot,
  BarChart3,
  Settings,
  Plus,
  Terminal,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useSessions } from "@/hooks/use-sessions"
import { ThemeToggle } from "@/components/theme-toggle"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sessions", label: "Sessions", icon: MessageSquare },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/usage", label: "Usage", icon: BarChart3 },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sessions, createSession } = useSessions()

  const handleNewSession = async () => {
    try {
      const session = await createSession()
      // Could redirect to new session here
      console.log("Created session:", session)
    } catch (error) {
      console.error("Failed to create session:", error)
    }
  }

  return (
    <aside className="w-72 h-screen bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="size-10 bg-primary/10 border border-primary/50 flex items-center justify-center">
            <Terminal className="size-5 text-primary" />
          </div>
          <div>
            <div className="text-base font-bold uppercase tracking-wider">NextCode</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">
              Dashboard
            </div>
          </div>
        </Link>
      </div>

      {/* Quick Action */}
      <div className="p-4 border-b border-sidebar-border">
        <Button
          variant="accent"
          size="default"
          className="w-full justify-start"
          onClick={handleNewSession}
        >
          <Plus className="size-4" />
          New Session
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3 px-2">
          Navigation
        </div>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2.5 text-sm uppercase tracking-wider transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-primary border-l-2 border-primary"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                  <item.icon className="size-5" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <Separator className="my-5" />

        {/* Recent Sessions */}
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3 px-2">
          Recent Sessions
        </div>
        <ScrollArea className="h-52">
          <ul className="space-y-1">
            {sessions.slice(0, 10).map((session) => (
              <li key={session.id}>
                <Link
                  href={`/sessions/${session.id}`}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-sm text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors truncate",
                    pathname === `/sessions/${session.id}` && "bg-sidebar-accent text-sidebar-foreground"
                  )}
                >
                  <MessageSquare className="size-4 shrink-0" />
                  <span className="truncate">{session.title || `Session ${session.id.slice(0, 8)}`}</span>
                </Link>
              </li>
            ))}
            {sessions.length === 0 && (
              <li className="px-4 py-2 text-sm text-muted-foreground">
                No sessions yet
              </li>
            )}
          </ul>
        </ScrollArea>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-2.5 text-sm text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors"
        >
          <Settings className="size-5" />
          <span className="uppercase tracking-wider">Settings</span>
        </Link>
      </div>
    </aside>
  )
}
