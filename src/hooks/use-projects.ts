"use client"

import useSWR from "swr"
import { getOpencodeClient } from "@/lib/opencode-client"

export interface Project {
  id: string
  worktree: string
  vcsDir?: string
  vcs?: "git"
  time: {
    created: number
    initialized?: number
  }
}

export function useProjects() {
  const client = getOpencodeClient()

  const { data: projects, error: listError, isLoading: listLoading } = useSWR(
    "projects",
    async () => {
      const response = await client.project.list()
      return response.data as Project[]
    },
    {
      revalidateOnFocus: false,
    }
  )

  const { data: currentProject, error: currentError, isLoading: currentLoading, mutate } = useSWR(
    "project-current",
    async () => {
      const response = await client.project.current()
      return response.data as Project
    },
    {
      revalidateOnFocus: false,
    }
  )

  return {
    projects: projects || [],
    currentProject,
    isLoading: listLoading || currentLoading,
    error: listError || currentError,
    refresh: mutate,
  }
}
