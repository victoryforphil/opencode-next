"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface Project {
  id: string
  worktree: string
  vcsDir?: string
  vcs?: "git"
  time: {
    created: number
    initialized?: number
  }
}

interface ProjectContextValue {
  selectedProject: Project | null
  selectedDirectory: string | null
  setSelectedProject: (project: Project | null) => void
  isLoading: boolean
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

const STORAGE_KEY = "opencode-selected-project"

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [selectedProject, setSelectedProjectState] = useState<Project | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const project = JSON.parse(stored) as Project
        setSelectedProjectState(project)
      }
    } catch (e) {
      console.error("Failed to load selected project:", e)
    }
    setIsLoading(false)
  }, [])

  const setSelectedProject = (project: Project | null) => {
    setSelectedProjectState(project)
    if (project) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  return (
    <ProjectContext.Provider
      value={{
        selectedProject,
        selectedDirectory: selectedProject?.worktree || null,
        setSelectedProject,
        isLoading,
      }}
    >
      {children}
    </ProjectContext.Provider>
  )
}

export function useProjectContext() {
  const context = useContext(ProjectContext)
  if (!context) {
    throw new Error("useProjectContext must be used within ProjectProvider")
  }
  return context
}
