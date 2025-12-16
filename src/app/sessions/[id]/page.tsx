"use client"

import { useParams } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DataPanel, DataGrid, DataCell } from "@/components/ui/data-panel"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSessionMessages, useSessionUsage } from "@/hooks/use-session-messages"
import { useSessions } from "@/hooks/use-sessions"
import {
  User,
  Bot,
  FileEdit,
  Terminal,
  Search,
  FolderSearch,
  Globe,
  Wrench,
} from "lucide-react"
import { useMemo } from "react"

// Tool icon mapping
const toolIcons: Record<string, React.ReactNode> = {
  edit: <FileEdit className="size-3" />,
  write: <FileEdit className="size-3" />,
  read: <Search className="size-3" />,
  bash: <Terminal className="size-3" />,
  glob: <FolderSearch className="size-3" />,
  grep: <Search className="size-3" />,
  webfetch: <Globe className="size-3" />,
  task: <Bot className="size-3" />,
}

function formatTokens(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

function formatCost(cost: number): string {
  if (cost < 0.01) return `$${cost.toFixed(4)}`
  return `$${cost.toFixed(2)}`
}

export default function SessionPage() {
  const params = useParams()
  const sessionId = params.id as string

  const { sessions } = useSessions()
  const { messages, isLoading, refresh } = useSessionMessages(sessionId)
  const usage = useSessionUsage(sessionId)

  const session = sessions.find((s) => s.id === sessionId)

  // Group messages by conversation turn
  const groupedMessages = useMemo(() => {
    const groups: Array<{
      user: (typeof messages)[0] | null
      assistant: (typeof messages)[0] | null
    }> = []

    let currentGroup: (typeof groups)[0] = { user: null, assistant: null }

    for (const msg of messages) {
      if (msg.info.role === "user") {
        if (currentGroup.user || currentGroup.assistant) {
          groups.push(currentGroup)
          currentGroup = { user: null, assistant: null }
        }
        currentGroup.user = msg
      } else if (msg.info.role === "assistant") {
        currentGroup.assistant = msg
        groups.push(currentGroup)
        currentGroup = { user: null, assistant: null }
      }
    }

    if (currentGroup.user || currentGroup.assistant) {
      groups.push(currentGroup)
    }

    return groups
  }, [messages])

  return (
    <div className="flex flex-col h-full">
      <Header
        title={session?.title || `Session ${sessionId.slice(0, 8)}`}
        subtitle={`ID: ${sessionId.slice(0, 16)}...`}
        onRefresh={refresh}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Messages */}
        <div className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 p-6">
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No messages yet
              </div>
            ) : (
              <div className="space-y-6 max-w-4xl mx-auto">
                {groupedMessages.map((group, idx) => (
                  <div key={idx} className="space-y-4">
                    {/* User Message */}
                    {group.user && (
                      <div className="flex gap-3">
                        <div className="size-8 bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                          <User className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                            User
                          </div>
                          <div className="bg-card border border-border p-4">
                            {group.user.parts.map((part) => {
                              if (part.type === "text") {
                                return (
                                  <p key={part.id} className="text-sm whitespace-pre-wrap">
                                    {part.text as string}
                                  </p>
                                )
                              }
                              return null
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Assistant Message */}
                    {group.assistant && (
                      <div className="flex gap-3">
                        <div className="size-8 bg-cyber/20 border border-cyber/50 text-cyber flex items-center justify-center shrink-0">
                          <Bot className="size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                              Assistant
                            </span>
                            {group.assistant.info.modelID && (
                              <Badge variant="outline" className="text-[9px]">
                                {group.assistant.info.modelID}
                              </Badge>
                            )}
                            {group.assistant.info.tokens && (
                              <span className="text-[9px] text-muted-foreground">
                                {formatTokens(
                                  group.assistant.info.tokens.input +
                                    group.assistant.info.tokens.output
                                )}{" "}
                                tokens
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            {group.assistant.parts.map((part) => {
                              if (part.type === "text") {
                                return (
                                  <div
                                    key={part.id}
                                    className="bg-card border border-border p-4"
                                  >
                                    <p className="text-sm whitespace-pre-wrap">
                                      {part.text as string}
                                    </p>
                                  </div>
                                )
                              }
                              if (part.type === "tool-call" || part.type === "tool") {
                                const toolName = (part.name as string) || "tool"
                                const icon = toolIcons[toolName] || (
                                  <Wrench className="size-3" />
                                )
                                const partInput = part.input as unknown
                                const inputStr = partInput
                                  ? typeof partInput === "string"
                                    ? partInput.slice(0, 200) + (partInput.length > 200 ? "..." : "")
                                    : JSON.stringify(partInput, null, 2).slice(0, 200) + (JSON.stringify(partInput).length > 200 ? "..." : "")
                                  : null
                                return (
                                  <div
                                    key={part.id}
                                    className="bg-muted/50 border border-border p-3 font-mono text-xs"
                                  >
                                    <div className="flex items-center gap-2 text-cyber">
                                      {icon}
                                      <span className="uppercase tracking-wider">
                                        {toolName}
                                      </span>
                                    </div>
                                    {inputStr && (
                                      <pre className="mt-2 text-[11px] text-muted-foreground overflow-x-auto">
                                        {inputStr}
                                      </pre>
                                    )}
                                  </div>
                                )
                              }
                              if (part.type === "subtask") {
                                return (
                                  <div
                                    key={part.id}
                                    className="bg-warning/10 border border-warning/30 p-3"
                                  >
                                    <div className="flex items-center gap-2 text-warning text-xs uppercase tracking-wider mb-1">
                                      <Bot className="size-3" />
                                      Sub-Agent: {part.agent as string}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                      {part.description as string}
                                    </p>
                                  </div>
                                )
                              }
                              return null
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Sidebar - Usage Stats */}
        <aside className="w-72 border-l border-border bg-card/50 p-4 space-y-4">
          <DataPanel title="TOKEN_USAGE">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Input</span>
                <span className="font-mono">{formatTokens(usage.input)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Output</span>
                <span className="font-mono">{formatTokens(usage.output)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Reasoning</span>
                <span className="font-mono">{formatTokens(usage.reasoning)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Cache Read</span>
                <span className="font-mono">{formatTokens(usage.cacheRead)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Cache Write</span>
                <span className="font-mono">{formatTokens(usage.cacheWrite)}</span>
              </div>
              <div className="border-t border-border pt-2 mt-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Est. Cost</span>
                  <span className="font-mono text-cyber">{formatCost(usage.cost)}</span>
                </div>
              </div>
            </div>
          </DataPanel>

          <DataPanel title="SESSION_INFO">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Messages</span>
                <span className="font-mono">{messages.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span className="font-mono">
                  {session ? new Date(session.time.created).toLocaleDateString() : "--"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Updated</span>
                <span className="font-mono">
                  {session ? new Date(session.time.updated).toLocaleDateString() : "--"}
                </span>
              </div>
            </div>
          </DataPanel>
        </aside>
      </div>
    </div>
  )
}
