"use client"

import { useState, useEffect } from "react"
import { useSessions } from "./use-sessions"
import { getOpencodeClient } from "@/lib/opencode-client"
import { calculateModelUsage, type ModelUsage } from "./use-model-usage"

interface DayUsage {
  date: string // "2025-12-15"
  input: number
  output: number
  reasoning: number
  cost: number
  sessions: Set<string>
  messages: number
}

interface SessionUsageData {
  sessionId: string
  sessionTitle: string
  createdAt: number
  usage: ModelUsage[]
  totals: {
    input: number
    output: number
    reasoning: number
    cost: number
    messages: number
  }
}

interface AggregateUsage {
  totals: {
    input: number
    output: number
    reasoning: number
    cacheRead: number
    cacheWrite: number
    cost: number
    messages: number
    sessions: number
  }
  bySession: SessionUsageData[]
  byDay: Array<{
    date: string
    input: number
    output: number
    reasoning: number
    cost: number
    sessions: number
    messages: number
  }>
  byModel: ModelUsage[]
  isLoading: boolean
  progress: { loaded: number; total: number }
}

export function useAggregateUsage(dateRangeDays: number = 14) {
  const { sessions } = useSessions()
  const [aggregateData, setAggregateData] = useState<AggregateUsage>({
    totals: {
      input: 0,
      output: 0,
      reasoning: 0,
      cacheRead: 0,
      cacheWrite: 0,
      cost: 0,
      messages: 0,
      sessions: 0,
    },
    bySession: [],
    byDay: [],
    byModel: [],
    isLoading: true,
    progress: { loaded: 0, total: 0 },
  })

  useEffect(() => {
    if (sessions.length === 0) {
      setAggregateData((prev) => ({ ...prev, isLoading: false }))
      return
    }

    const client = getOpencodeClient()
    let cancelled = false

    async function fetchAllSessionsUsage() {
      setAggregateData((prev) => ({
        ...prev,
        isLoading: true,
        progress: { loaded: 0, total: sessions.length },
      }))

      const cutoffDate = Date.now() - dateRangeDays * 24 * 60 * 60 * 1000
      const byDayMap = new Map<string, DayUsage>()
      const byModelMap = new Map<string, ModelUsage>()
      const bySessionData: SessionUsageData[] = []

      let totals = {
        input: 0,
        output: 0,
        reasoning: 0,
        cacheRead: 0,
        cacheWrite: 0,
        cost: 0,
        messages: 0,
        sessions: 0,
      }

      // Fetch messages for each session
      let loaded = 0
      for (const session of sessions) {
        if (cancelled) return

        try {
          const response = await client.session.messages({
            sessionID: session.id,
          })
          const messages = response.data as any[]

          // Calculate usage for this session
          const sessionModelUsage = calculateModelUsage(messages)
          const sessionTotals = sessionModelUsage.reduce(
            (acc, usage) => {
              acc.input += usage.input
              acc.output += usage.output
              acc.reasoning += usage.reasoning
              acc.cost += usage.cost
              acc.messages += usage.messageCount
              return acc
            },
            { input: 0, output: 0, reasoning: 0, cost: 0, messages: 0 }
          )

          // Add to session breakdown
          bySessionData.push({
            sessionId: session.id,
            sessionTitle: session.title || `Session ${session.id.slice(0, 8)}`,
            createdAt: session.time.created,
            usage: sessionModelUsage,
            totals: sessionTotals,
          })

          // Aggregate by day and model
          for (const msg of messages) {
            if (msg.info.role !== "assistant" || !msg.info.tokens) continue

            const msgDate = msg.info.time.created * 1000 // Convert to ms
            if (msgDate < cutoffDate) continue

            const dateStr = new Date(msgDate).toISOString().split("T")[0]

            // Aggregate by day
            const dayData = byDayMap.get(dateStr) || {
              date: dateStr,
              input: 0,
              output: 0,
              reasoning: 0,
              cost: 0,
              sessions: new Set<string>(),
              messages: 0,
            }
            dayData.input += msg.info.tokens.input || 0
            dayData.output += msg.info.tokens.output || 0
            dayData.reasoning += msg.info.tokens.reasoning || 0
            dayData.cost += msg.info.cost || 0
            dayData.sessions.add(session.id)
            dayData.messages += 1
            byDayMap.set(dateStr, dayData)

            // Aggregate by model
            if (msg.info.modelID) {
              const key = `${msg.info.providerID}:${msg.info.modelID}`
              const existing = byModelMap.get(key) || {
                modelId: msg.info.modelID,
                providerId: msg.info.providerID || "unknown",
                displayName: formatModelName(msg.info.modelID),
                input: 0,
                output: 0,
                reasoning: 0,
                cacheRead: 0,
                cacheWrite: 0,
                cost: 0,
                messageCount: 0,
              }
              existing.input += msg.info.tokens.input || 0
              existing.output += msg.info.tokens.output || 0
              existing.reasoning += msg.info.tokens.reasoning || 0
              existing.cacheRead += msg.info.tokens.cache?.read || 0
              existing.cacheWrite += msg.info.tokens.cache?.write || 0
              existing.cost += msg.info.cost || 0
              existing.messageCount += 1
              byModelMap.set(key, existing)
            }

            // Update totals
            totals.input += msg.info.tokens.input || 0
            totals.output += msg.info.tokens.output || 0
            totals.reasoning += msg.info.tokens.reasoning || 0
            totals.cacheRead += msg.info.tokens.cache?.read || 0
            totals.cacheWrite += msg.info.tokens.cache?.write || 0
            totals.cost += msg.info.cost || 0
            totals.messages += 1
          }

          totals.sessions += 1
        } catch (error) {
          console.error(`Failed to fetch messages for session ${session.id}:`, error)
        }

        loaded += 1
        if (!cancelled) {
          setAggregateData((prev) => ({
            ...prev,
            progress: { loaded, total: sessions.length },
          }))
        }
      }

      if (cancelled) return

      // Convert maps to sorted arrays
      const byDay = Array.from(byDayMap.values())
        .map((d) => ({
          date: d.date,
          input: d.input,
          output: d.output,
          reasoning: d.reasoning,
          cost: d.cost,
          sessions: d.sessions.size,
          messages: d.messages,
        }))
        .sort((a, b) => a.date.localeCompare(b.date))

      const byModel = Array.from(byModelMap.values()).sort((a, b) => b.cost - a.cost)

      setAggregateData({
        totals,
        bySession: bySessionData.sort((a, b) => b.createdAt - a.createdAt),
        byDay,
        byModel,
        isLoading: false,
        progress: { loaded: sessions.length, total: sessions.length },
      })
    }

    fetchAllSessionsUsage()

    return () => {
      cancelled = true
    }
  }, [sessions, dateRangeDays])

  return aggregateData
}

function formatModelName(modelId: string): string {
  return modelId
    .replace(/-/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase())
    .replace(/(\d+)k/gi, "$1K")
}
