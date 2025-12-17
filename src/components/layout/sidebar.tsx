"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect, useCallback, useRef } from "react"
import {
  LayoutDashboard,
  MessageSquare,
  Bot,
  BarChart3,
  Settings,
  Plus,
  Terminal,
  X,
  Plug,
  AlertCircle,
  CheckCircle2,
  Loader2,
  PanelLeftClose,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CollapsibleSection } from "@/components/ui/collapsible-section"
import { useSessions } from "@/hooks/use-sessions"
import { useMcps } from "@/hooks/use-mcps"
import { ThemeToggle } from "@/components/theme-toggle"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sessions", label: "Sessions", icon: MessageSquare },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/usage", label: "Usage", icon: BarChart3 },
]

// MCP status indicator
function McpStatusIcon({ status }: { status: string }) {
  switch (status) {
    case "connected":
      return <CheckCircle2 className="size-3 text-green-500" />
    case "failed":
      return <AlertCircle className="size-3 text-destructive" />
    case "needs_auth":
      return <AlertCircle className="size-3 text-yellow-500" />
    case "disabled":
      return <div className="size-3 rounded-full bg-muted-foreground/30" />
    default:
      return <Loader2 className="size-3 animate-spin text-muted-foreground" />
  }
}

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  width?: number
  onWidthChange?: (width: number) => void
}

export function Sidebar({
  isOpen = true,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
  width = 288,
  onWidthChange,
}: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { sessions, createSession } = useSessions()
  const { mcpServers, isLoading: mcpsLoading } = useMcps()
  const resizeRef = useRef<HTMLDivElement>(null)
  const [isResizing, setIsResizing] = useState(false)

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

  // Resize handling
  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
  }, [])

  useEffect(() => {
    if (!isResizing) return

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = Math.min(Math.max(200, e.clientX), 400)
      onWidthChange?.(newWidth)
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing, onWidthChange])

  // Collapsed view
  if (isCollapsed) {
    return (
      <aside className="hidden lg:flex flex-col w-14 bg-sidebar border-r border-sidebar-border">
        <div className="h-14 flex items-center justify-center border-b border-sidebar-border">
          <button
            onClick={onToggleCollapse}
            className="size-10 flex items-center justify-center text-primary hover:bg-sidebar-accent transition-colors"
            title="Expand sidebar"
          >
            <Terminal className="size-5" />
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center py-3 gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "size-10 flex items-center justify-center transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                )}
                title={item.label}
              >
                <item.icon className="size-4" />
              </Link>
            )
          })}
        </div>
        <div className="p-2 border-t border-sidebar-border flex flex-col items-center gap-2">
          <ThemeToggle />
        </div>
      </aside>
    )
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
          "fixed lg:relative inset-y-0 left-0 z-50 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-200 ease-in-out",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ width: `${width}px` }}
      >
        {/* Resize handle */}
        <div
          ref={resizeRef}
          onMouseDown={startResize}
          className={cn(
            "absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/30 transition-colors hidden lg:block",
            isResizing && "bg-primary/50"
          )}
        />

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
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex p-1 text-muted-foreground hover:text-foreground"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="size-4" />
            </button>
            <button
              onClick={onClose}
              className="lg:hidden p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          </div>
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

        {/* Main content with scroll */}
        <ScrollArea className="flex-1">
          <nav className="p-3 space-y-4">
            {/* Navigation */}
            <CollapsibleSection title="Navigation" storageKey="sidebar-nav" headerClassName="px-2 mb-2">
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
            </CollapsibleSection>

            {/* Recent Sessions */}
            <CollapsibleSection title="Recent Sessions" storageKey="sidebar-sessions" headerClassName="px-2 mb-2">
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
            </CollapsibleSection>

            {/* MCP Servers */}
            <CollapsibleSection title="MCP Servers" storageKey="sidebar-mcps" headerClassName="px-2 mb-2">
              {mcpsLoading ? (
                <div className="px-3 py-2 text-xs text-muted-foreground flex items-center gap-2">
                  <Loader2 className="size-3 animate-spin" />
                  Loading...
                </div>
              ) : mcpServers.length === 0 ? (
                <div className="px-3 py-2 text-xs text-muted-foreground">
                  No MCP servers configured
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {mcpServers.map((mcp) => (
                    <li key={mcp.id}>
                      <div
                        className="flex items-center gap-2 px-3 py-1.5 text-xs text-sidebar-foreground/60"
                        title={mcp.error || mcp.status}
                      >
                        <McpStatusIcon status={mcp.status} />
                        <Plug className="size-3 shrink-0" />
                        <span className="truncate flex-1">{mcp.id}</span>
                        {mcp.tools && mcp.tools.length > 0 && (
                          <span className="text-[10px] text-muted-foreground">
                            {mcp.tools.length}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CollapsibleSection>
          </nav>
        </ScrollArea>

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
