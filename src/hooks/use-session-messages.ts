"use client"

import useSWR from "swr"
import { getOpencodeClient } from "@/lib/opencode-client"

interface Message {
  info: {
    id: string
    sessionID: string
    role: "user" | "assistant"
    parentID?: string
    modelID?: string
    providerID?: string
    agent?: string
    cost?: number
    tokens?: {
      input: number
      output: number
      reasoning: number
      cache: {
        read: number
        write: number
      }
    }
    time: {
      created: number
      completed?: number
    }
  }
  parts: Array<{
    id: string
    type: string
    [key: string]: unknown
  }>
}

export function useSessionMessages(sessionId: string | null) {
  const client = getOpencodeClient()

  const { data, error, isLoading, mutate } = useSWR(
    sessionId ? `session-messages-${sessionId}` : null,
    async () => {
      if (!sessionId) return []
      const response = await client.session.messages({ sessionID: sessionId })
      return response.data as Message[]
    },
    {
      refreshInterval: 2000,
    }
  )

  return {
    messages: data || [],
    isLoading,
    error,
    refresh: mutate,
  }
}

// Aggregate usage from all messages in a session
export function useSessionUsage(sessionId: string | null) {
  const { messages } = useSessionMessages(sessionId)

  const usage = messages.reduce(
    (acc, msg) => {
      if (msg.info.role === "assistant" && msg.info.tokens) {
        acc.input += msg.info.tokens.input || 0
        acc.output += msg.info.tokens.output || 0
        acc.reasoning += msg.info.tokens.reasoning || 0
        acc.cacheRead += msg.info.tokens.cache?.read || 0
        acc.cacheWrite += msg.info.tokens.cache?.write || 0
        acc.cost += msg.info.cost || 0
      }
      return acc
    },
    {
      input: 0,
      output: 0,
      reasoning: 0,
      cacheRead: 0,
      cacheWrite: 0,
      cost: 0,
    }
  )

  return usage
}
