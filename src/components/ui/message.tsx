"use client"

import { User, Bot, Loader2 } from "lucide-react"
import { Badge } from "./badge"
import { formatTokens } from "@/lib/utils"

interface MessageAvatarProps {
  role: "user" | "assistant"
}

export function MessageAvatar({ role }: MessageAvatarProps) {
  if (role === "user") {
    return (
      <div className="size-6 md:size-8 bg-primary text-primary-foreground flex items-center justify-center shrink-0">
        <User className="size-3 md:size-4" />
      </div>
    )
  }
  return (
    <div className="size-6 md:size-8 bg-white/10 border border-white/20 text-white flex items-center justify-center shrink-0">
      <Bot className="size-3 md:size-4" />
    </div>
  )
}

interface MessageHeaderProps {
  role: "user" | "assistant"
  modelID?: string
  tokens?: { input: number; output: number }
}

export function MessageHeader({ role, modelID, tokens }: MessageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 md:gap-2 mb-1">
      <span className="text-[9px] md:text-[10px] uppercase tracking-wider text-muted-foreground">
        {role === "user" ? "User" : "Assistant"}
      </span>
      {modelID && (
        <Badge variant="outline" className="text-[8px] md:text-[9px]">
          {modelID}
        </Badge>
      )}
      {tokens && (
        <span className="text-[8px] md:text-[9px] text-muted-foreground">
          {formatTokens(tokens.input + tokens.output)} tokens
        </span>
      )}
    </div>
  )
}

interface MessageContentProps {
  children: React.ReactNode
}

export function MessageContent({ children }: MessageContentProps) {
  return (
    <div className="bg-card border border-border p-3 md:p-4">
      {children}
    </div>
  )
}

interface MessageTextProps {
  text: string
}

export function MessageText({ text }: MessageTextProps) {
  return (
    <p className="text-xs md:text-sm whitespace-pre-wrap break-words">
      {text}
    </p>
  )
}

interface StreamingIndicatorProps {
  isSending?: boolean
  streamingText?: string
}

export function StreamingIndicator({ isSending, streamingText }: StreamingIndicatorProps) {
  return (
    <div className="flex gap-2 md:gap-3">
      <MessageAvatar role="assistant" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[9px] md:text-[10px] uppercase tracking-wider text-muted-foreground">
            Assistant
          </span>
          <Loader2 className="size-3 animate-spin text-muted-foreground" />
          <span className="text-[9px] text-muted-foreground">
            {isSending ? "Sending..." : "Thinking..."}
          </span>
        </div>
        <MessageContent>
          {streamingText ? (
            <p className="text-xs md:text-sm whitespace-pre-wrap break-words">
              {streamingText}
              <span className="inline-block w-2 h-4 bg-foreground/50 animate-pulse ml-0.5" />
            </p>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <div className="size-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="size-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="size-2 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
        </MessageContent>
      </div>
    </div>
  )
}
