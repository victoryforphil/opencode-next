"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { getOpencodeClient } from "@/lib/opencode-client"

interface StreamingState {
  isStreaming: boolean
  streamingMessageId: string | null
  streamingText: string
  streamingParts: Map<string, { type: string; text: string; [key: string]: unknown }>
}

interface UseStreamingMessageOptions {
  sessionId: string | null
  onMessageUpdate?: () => void
  onStreamStart?: () => void
  onStreamEnd?: () => void
}

// Event types from SDK
type EventType = {
  type: string
  properties?: Record<string, unknown>
}

export function useStreamingMessage({
  sessionId,
  onMessageUpdate,
  onStreamStart,
  onStreamEnd,
}: UseStreamingMessageOptions) {
  const [state, setState] = useState<StreamingState>({
    isStreaming: false,
    streamingMessageId: null,
    streamingText: "",
    streamingParts: new Map(),
  })
  
  const isListeningRef = useRef(false)
  const shouldStopRef = useRef(false)
  const client = getOpencodeClient()

  const startListening = useCallback(async () => {
    if (!sessionId || isListeningRef.current) return

    isListeningRef.current = true
    shouldStopRef.current = false

    try {
      const result = await client.event.subscribe()
      const stream = result.stream

      // Handle SSE events - Event type comes directly without wrapper
      for await (const event of stream) {
        if (shouldStopRef.current) break
        if (!event) continue
        
        const eventData = event as EventType
        const eventType = eventData.type
        const properties = eventData.properties

        switch (eventType) {
          case "session.status": {
            // Session status changed (busy/idle)
            const statusProps = properties as { sessionID?: string; status?: { type: string } }
            if (statusProps?.sessionID === sessionId) {
              if (statusProps.status?.type === "busy") {
                setState(prev => ({
                  ...prev,
                  isStreaming: true,
                }))
                onStreamStart?.()
              } else if (statusProps.status?.type === "idle") {
                setState(prev => ({
                  ...prev,
                  isStreaming: false,
                  streamingMessageId: null,
                  streamingText: "",
                  streamingParts: new Map(),
                }))
                onStreamEnd?.()
                onMessageUpdate?.()
              }
            }
            break
          }

          case "session.updated": {
            const sessionData = properties as { id?: string; status?: string }
            if (sessionData?.id === sessionId) {
              if (sessionData.status === "busy") {
                setState(prev => ({
                  ...prev,
                  isStreaming: true,
                }))
                onStreamStart?.()
              } else if (sessionData.status === "idle") {
                setState(prev => ({
                  ...prev,
                  isStreaming: false,
                  streamingMessageId: null,
                  streamingText: "",
                  streamingParts: new Map(),
                }))
                onStreamEnd?.()
                onMessageUpdate?.()
              }
            }
            break
          }

          case "message.updated": {
            const msgProps = properties as { info?: { sessionID?: string; id?: string; role?: string } }
            const msgInfo = msgProps?.info
            if (msgInfo?.sessionID === sessionId && msgInfo?.role === "assistant") {
              setState(prev => ({
                ...prev,
                isStreaming: true,
                streamingMessageId: msgInfo.id || null,
              }))
              onStreamStart?.()
            }
            break
          }

          case "message.part.updated": {
            const partProps = properties as { part?: { id?: string; sessionID?: string; type?: string; text?: string }; delta?: string }
            const part = partProps?.part
            const delta = partProps?.delta
            
            // Only handle parts for our session
            if (part?.sessionID !== sessionId) break
            
            if (part?.type === "text") {
              setState(prev => {
                const newParts = new Map(prev.streamingParts)
                const existing = newParts.get(part.id || "") || { type: "text", text: "" }
                
                // If delta is provided, append it; otherwise use the full text
                const newText = delta 
                  ? (existing.text || "") + delta
                  : (part.text || "")
                
                newParts.set(part.id || "", { ...existing, text: newText, type: "text" })
                
                // Combine all text parts
                const allText = Array.from(newParts.values())
                  .filter(p => p.type === "text")
                  .map(p => p.text)
                  .join("")
                
                return {
                  ...prev,
                  isStreaming: true,
                  streamingText: allText,
                  streamingParts: newParts,
                }
              })
            }
            break
          }

          case "session.idle": {
            const idleProps = properties as { sessionID?: string }
            if (idleProps?.sessionID === sessionId) {
              setState(prev => ({
                ...prev,
                isStreaming: false,
                streamingMessageId: null,
                streamingText: "",
                streamingParts: new Map(),
              }))
              onStreamEnd?.()
              onMessageUpdate?.()
            }
            break
          }
        }
      }
    } catch (err) {
      console.error("SSE connection error:", err)
    } finally {
      isListeningRef.current = false
      // Reconnect if not intentionally stopped
      if (!shouldStopRef.current && sessionId) {
        setTimeout(() => startListening(), 1000)
      }
    }
  }, [sessionId, client, onMessageUpdate, onStreamStart, onStreamEnd])

  // Start listening when session changes
  useEffect(() => {
    if (sessionId) {
      startListening()
    }

    return () => {
      shouldStopRef.current = true
    }
  }, [sessionId, startListening])

  // Reconnect on visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && sessionId && !isListeningRef.current) {
        startListening()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [sessionId, startListening])

  return {
    isStreaming: state.isStreaming,
    streamingMessageId: state.streamingMessageId,
    streamingText: state.streamingText,
  }
}
