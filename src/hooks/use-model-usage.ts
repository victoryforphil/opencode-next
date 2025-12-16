"use client"

import { useSessions } from "./use-sessions"
import { useSessionMessages } from "./use-session-messages"
import { useMemo } from "react"

interface ModelUsage {
  modelId: string
  providerId: string
  displayName: string
  input: number
  output: number
  reasoning: number
  cacheRead: number
  cacheWrite: number
  cost: number
  messageCount: number
}

// Get usage aggregated by model type across all sessions
export function useModelUsage() {
  const { sessions } = useSessions()

  // We need to get messages for all sessions - this is a simplified version
  // In production, you'd want a dedicated API endpoint for this
  const sessionIds = sessions.map((s) => s.id)

  return {
    sessionIds,
    // Usage will be calculated per-session when viewing
    totalSessions: sessions.length,
  }
}

// Calculate usage from messages grouped by model
export function calculateModelUsage(
  messages: Array<{
    info: {
      role: string
      modelID?: string
      providerID?: string
      tokens?: {
        input: number
        output: number
        reasoning: number
        cache: { read: number; write: number }
      }
      cost?: number
    }
  }>
): ModelUsage[] {
  const usageByModel = new Map<string, ModelUsage>()

  for (const msg of messages) {
    if (msg.info.role !== "assistant" || !msg.info.modelID) continue

    const key = `${msg.info.providerID}:${msg.info.modelID}`
    const existing = usageByModel.get(key) || {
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

    existing.input += msg.info.tokens?.input || 0
    existing.output += msg.info.tokens?.output || 0
    existing.reasoning += msg.info.tokens?.reasoning || 0
    existing.cacheRead += msg.info.tokens?.cache?.read || 0
    existing.cacheWrite += msg.info.tokens?.cache?.write || 0
    existing.cost += msg.info.cost || 0
    existing.messageCount += 1

    usageByModel.set(key, existing)
  }

  return Array.from(usageByModel.values()).sort((a, b) => b.cost - a.cost)
}

function formatModelName(modelId: string): string {
  // Clean up model names for display
  return modelId
    .replace(/-/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase())
    .replace(/(\d+)k/gi, "$1K")
}

export type { ModelUsage }
