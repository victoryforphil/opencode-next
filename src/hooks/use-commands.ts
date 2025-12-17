"use client"

import useSWR from "swr"
import { getOpencodeClient } from "@/lib/opencode-client"

export interface Command {
  name: string
  description?: string
  agent?: string
  model?: string
  template: string
  subtask?: boolean
}

export function useCommands() {
  const client = getOpencodeClient()

  const { data, error, isLoading } = useSWR(
    "commands",
    async () => {
      const response = await client.command.list()
      return response.data
    },
    {
      revalidateOnFocus: false,
    }
  )

  return {
    commands: (data || []) as Command[],
    isLoading,
    error,
  }
}
