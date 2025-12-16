"use client"

import useSWR from "swr"
import { getOpencodeClient } from "@/lib/opencode-client"

export function useAgents() {
  const client = getOpencodeClient()

  const { data, error, isLoading } = useSWR(
    "agents",
    async () => {
      const response = await client.app.agents()
      return response.data
    },
    {
      revalidateOnFocus: false,
    }
  )

  // Separate agents by mode
  const primaryAgents = data?.filter((agent) => agent.mode === "primary") || []
  const subAgents = data?.filter((agent) => agent.mode === "subagent") || []
  const allModeAgents = data?.filter((agent) => agent.mode === "all") || []

  return {
    agents: data || [],
    primaryAgents,
    subAgents,
    allModeAgents,
    isLoading,
    error,
  }
}
