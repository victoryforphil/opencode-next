"use client"

import { useState, useCallback, useRef } from "react"

export interface StreamingMessage {
  id: string
  role: "user" | "assistant"
  parts: Array<{
    id: string
    type: string
    text?: string
    name?: string
    input?: unknown
    output?: unknown
    description?: string
    agent?: string
  }>
  info: {
    role: string
    modelID?: string
    agent?: string
    tokens?: {
      input: number
      output: number
    }
  }
}

interface UseStreamingMessageOptions {
  sessionId: string
  onComplete?: () => void
  onError?: (error: Error) => void
}

export function useStreamingMessage({ sessionId, onComplete, onError }: UseStreamingMessageOptions) {
  const [streamingMessage, setStreamingMessage] = useState<StreamingMessage | null>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(
    async (
      message: string,
      options?: {
        model?: { providerID: string; modelID: string }
        agent?: string
      }
    ) => {
      try {
        setIsStreaming(true)
        setError(null)
        setStreamingMessage(null)

        // Cancel any ongoing stream
        if (abortControllerRef.current) {
          abortControllerRef.current.abort()
        }

        abortControllerRef.current = new AbortController()

        // Initialize assistant message
        const assistantMessage: StreamingMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          parts: [],
          info: { role: "assistant" },
        }

        setStreamingMessage(assistantMessage)

        // For now, use the regular promptAsync API
        // TODO: Switch to SSE when OpenCode server supports it
        const response = await fetch("/api/session.promptAsync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            path: { sessionID: sessionId },
            body: {
              message,
              ...(options?.model && { model: options.model }),
              ...(options?.agent && { agent: options.agent }),
            },
          }),
          signal: abortControllerRef.current.signal,
        })

        if (!response.ok) {
          throw new Error(`Failed to send message: ${response.statusText}`)
        }

        // Since we don't have streaming yet, just complete immediately
        setIsStreaming(false)
        onComplete?.()
      } catch (err) {
        if (err instanceof Error) {
          if (err.name === "AbortError") {
            return
          }
          setError(err)
          onError?.(err)
        }
        setIsStreaming(false)
      }
    },
    [sessionId, onComplete, onError]
  )

  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsStreaming(false)
  }, [])

  return {
    sendMessage,
    streamingMessage,
    isStreaming,
    error,
    cancelStream,
  }
}
