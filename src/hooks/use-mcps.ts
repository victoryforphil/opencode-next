"use client"

import useSWR from "swr"
import { getOpencodeClient } from "@/lib/opencode-client"

export interface McpServer {
  id: string
  status: "connected" | "disabled" | "failed" | "needs_auth" | "needs_client_registration"
  error?: string
  tools?: Array<{
    name: string
    description?: string
  }>
}

export function useMcps() {
  const client = getOpencodeClient()

  const { data, error, isLoading, mutate } = useSWR(
    "mcps",
    async () => {
      const response = await client.mcp.status()
      return response.data
    },
    {
      revalidateOnFocus: false,
      refreshInterval: 30000, // Refresh every 30 seconds
    }
  )

  // Transform the data into a more usable format
  const mcpServers: McpServer[] = data
    ? Object.entries(data).map(([id, status]) => {
        const statusObj = status as { status: string; error?: string; tools?: Array<{ name: string; description?: string }> }
        return {
          id,
          status: statusObj.status as McpServer["status"],
          error: statusObj.error,
          tools: statusObj.tools,
        }
      })
    : []

  const connectedMcps = mcpServers.filter((mcp) => mcp.status === "connected")
  const failedMcps = mcpServers.filter((mcp) => mcp.status === "failed")

  return {
    mcpServers,
    connectedMcps,
    failedMcps,
    isLoading,
    error,
    refresh: mutate,
  }
}
