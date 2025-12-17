"use client"

import { useState, useEffect } from "react"
import { Menu, Terminal, FolderOpen, ChevronDown, Check } from "lucide-react"
import { Sidebar } from "./sidebar"
import { useProjects } from "@/hooks/use-projects"
import { useProjectContext } from "@/hooks/use-project-context"
import Link from "next/link"

// Storage keys for persisting sidebar state
const STORAGE_KEYS = {
  leftCollapsed: "sidebar-left-collapsed",
  leftWidth: "sidebar-left-width",
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [leftCollapsed, setLeftCollapsed] = useState(false)
  const [leftWidth, setLeftWidth] = useState(288)
  const [showProjectSelector, setShowProjectSelector] = useState(false)
  
  const { projects, currentProject, isLoading: projectsLoading } = useProjects()
  const { selectedProject, setSelectedProject } = useProjectContext()

  // Use selected project if set, otherwise fall back to current project from server
  const activeProject = selectedProject || currentProject

  // Load persisted state on mount
  useEffect(() => {
    const storedCollapsed = localStorage.getItem(STORAGE_KEYS.leftCollapsed)
    const storedWidth = localStorage.getItem(STORAGE_KEYS.leftWidth)
    
    if (storedCollapsed !== null) {
      setLeftCollapsed(storedCollapsed === "true")
    }
    if (storedWidth !== null) {
      setLeftWidth(parseInt(storedWidth, 10))
    }
  }, [])

  // Persist state changes
  const handleLeftCollapse = () => {
    const newState = !leftCollapsed
    setLeftCollapsed(newState)
    localStorage.setItem(STORAGE_KEYS.leftCollapsed, String(newState))
  }

  const handleLeftWidthChange = (width: number) => {
    setLeftWidth(width)
    localStorage.setItem(STORAGE_KEYS.leftWidth, String(width))
  }

  // Get display name for current project
  const getProjectDisplayName = (worktree: string) => {
    const parts = worktree.split("/")
    return parts[parts.length - 1] || worktree
  }

  const handleProjectSelect = (project: typeof projects[0]) => {
    setSelectedProject(project)
    setShowProjectSelector(false)
    // Reload the page to refresh all data with new project context
    window.location.reload()
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 h-12 bg-background border-b border-border flex items-center justify-between px-4 z-30 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1.5 text-muted-foreground hover:text-foreground"
        >
          <Menu className="size-5" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <Terminal className="size-4 text-primary" />
          <span className="text-sm font-bold uppercase tracking-wider">OpenCode</span>
        </Link>
        <div className="w-8" /> {/* Spacer for balance */}
      </div>

      {/* Left Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={leftCollapsed}
        onToggleCollapse={handleLeftCollapse}
        width={leftWidth}
        onWidthChange={handleLeftWidthChange}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar with Workspace Selector (desktop only) */}
        <div className="hidden lg:flex h-10 border-b border-border bg-background/50 items-center px-4 gap-4">
          {/* Workspace Selector */}
          <div className="relative">
            <button
              onClick={() => setShowProjectSelector(!showProjectSelector)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-accent transition-colors"
            >
              <FolderOpen className="size-3.5 text-muted-foreground" />
              {projectsLoading ? (
                <span className="text-muted-foreground">Loading...</span>
              ) : activeProject ? (
                <span className="font-mono">{getProjectDisplayName(activeProject.worktree)}</span>
              ) : (
                <span className="text-muted-foreground">No workspace</span>
              )}
              <ChevronDown className="size-3 text-muted-foreground" />
            </button>

            {/* Project Dropdown */}
            {showProjectSelector && projects.length > 0 && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProjectSelector(false)}
                />
                <div className="absolute top-full left-0 mt-1 w-80 bg-card border border-border shadow-lg z-50 max-h-80 overflow-y-auto">
                  <div className="p-1.5 border-b border-border">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground px-2">
                      Workspaces ({projects.length})
                    </span>
                  </div>
                  {projects.map((project) => {
                    const isActive = activeProject?.id === project.id
                    return (
                      <button
                        key={project.id}
                        onClick={() => handleProjectSelect(project)}
                        className={`w-full flex items-start gap-2 px-3 py-2 text-left hover:bg-accent transition-colors ${
                          isActive ? "bg-accent" : ""
                        }`}
                      >
                        <FolderOpen className="size-3.5 text-muted-foreground mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium truncate flex items-center gap-2">
                            {getProjectDisplayName(project.worktree)}
                            {isActive && <Check className="size-3 text-primary" />}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate font-mono">
                            {project.worktree}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </>
            )}
          </div>

          {/* Current path display */}
          {activeProject && (
            <div className="flex-1 text-[10px] text-muted-foreground font-mono truncate">
              {activeProject.worktree}
            </div>
          )}
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-auto dot-grid pt-12 lg:pt-0">
          {children}
        </main>
      </div>
    </div>
  )
}
