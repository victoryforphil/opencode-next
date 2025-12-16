"use client"

import useSWR from "swr"
import { getOpencodeClient } from "@/lib/opencode-client"

export function useSessions() {
  const client = getOpencodeClient()

  const { data, error, isLoading, mutate } = useSWR(
    "sessions",
    async () => {
      const response = await client.session.list()
      return response.data
    },
    {
      refreshInterval: 5000,
    }
  )

  const createSession = async (title?: string) => {
    const response = await client.session.create({ title })
    await mutate()
    return response.data
  }

  const deleteSession = async (sessionId: string) => {
    await client.session.delete({ sessionID: sessionId })
    await mutate()
  }

  return {
    sessions: data || [],
    isLoading,
    error,
    createSession,
    deleteSession,
    refresh: mutate,
  }
}
