"use client"

import { useState, useCallback } from "react"
import { getOpencodeClient } from "@/lib/opencode-client"

interface UseSendMessageOptions {
  sessionId: string
  onSuccess?: () => void
  onError?: (error: Error) => void
}

export function useSendMessage({ sessionId, onSuccess, onError }: UseSendMessageOptions) {
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const client = getOpencodeClient()

  const sendMessage = useCallback(
    async (
      message: string,
      options?: {
        model?: { providerID: string; modelID: string }
        agent?: string
      }
    ) => {
      if (!message.trim() || !sessionId) {
        return
      }

      setIsSending(true)
      setError(null)

      try {
        await client.session.promptAsync({
          sessionID: sessionId,
          parts: [
            {
              type: "text",
              text: message.trim(),
            },
          ],
          ...(options?.model && { model: options.model }),
          ...(options?.agent && { agent: options.agent }),
        })

        onSuccess?.()
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Failed to send message")
        setError(error)
        onError?.(error)
        throw error
      } finally {
        setIsSending(false)
      }
    },
    [sessionId, client, onSuccess, onError]
  )

  return {
    sendMessage,
    isSending,
    error,
  }
}
