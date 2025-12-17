"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  MessageSquare,
  Bot,
  BarChart3,
  Settings,
  Plus,
  Terminal,
  X,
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

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { sessions, createSession } = useSessions()

  const handleNewSession = async () => {
    try {
      const session = await createSession()
      if (session?.id) {
        router.push(`/sessions/${session.id}`)
        onClose?.()
      }
    } catch (error) {
      console.error("Failed to create session:", error)
    }
  }

  const handleNavClick = () => {
    onClose?.()
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:relative inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-200 ease-in-out",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-2" onClick={handleNavClick}>
            <div className="size-8 bg-primary/10 border border-primary/50 flex items-center justify-center">
              <Terminal className="size-4 text-primary" />
            </div>
            <div>
              <div className="text-sm font-bold uppercase tracking-wider">OpenCode</div>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Quick Action */}
        <div className="p-3 border-b border-sidebar-border">
          <Button
            variant="accent"
            size="sm"
            className="w-full justify-start"
            onClick={handleNewSession}
          >
            <Plus className="size-4" />
            New Session
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 overflow-hidden">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 px-2">
            Navigation
          </div>
          <ul className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={handleNavClick}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 text-xs uppercase tracking-wider transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-primary border-l-2 border-primary"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <Separator className="my-4" />

          {/* Recent Sessions */}
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 px-2">
            Recent Sessions
          </div>
          <ScrollArea className="h-40">
            <ul className="space-y-0.5">
              {sessions.slice(0, 8).map((session) => (
                <li key={session.id}>
                  <Link
                    href={`/sessions/${session.id}`}
                    onClick={handleNavClick}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 text-xs text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors truncate",
                      pathname === `/sessions/${session.id}` && "bg-sidebar-accent text-sidebar-foreground"
                    )}
                  >
                    <MessageSquare className="size-3 shrink-0" />
                    <span className="truncate">{session.title || `Session ${session.id.slice(0, 8)}`}</span>
                  </Link>
                </li>
              ))}
              {sessions.length === 0 && (
                <li className="px-3 py-1.5 text-xs text-muted-foreground">
                  No sessions yet
                </li>
              )}
            </ul>
          </ScrollArea>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-sidebar-border space-y-2">
          <div className="flex items-center justify-between px-2">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Theme</span>
            <ThemeToggle />
          </div>
          <Link
            href="/settings"
            onClick={handleNavClick}
            className="flex items-center gap-2 px-3 py-2 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors"
          >
            <Settings className="size-4" />
            <span className="uppercase tracking-wider">Settings</span>
          </Link>
        </div>
      </aside>
    </>
  )
}
