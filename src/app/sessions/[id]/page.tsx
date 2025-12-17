"use client"

import { useParams } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Badge } from "@/components/ui/badge"
import { DataPanel } from "@/components/ui/data-panel"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSessionMessages, useSessionUsage } from "@/hooks/use-session-messages"
import { useSessions } from "@/hooks/use-sessions"
import { useSendMessage } from "@/hooks/use-send-message"
import { useProviders } from "@/hooks/use-providers"
import { useAgents } from "@/hooks/use-agents"
import { ChatInput } from "@/components/ui/chat-input"
import {
  User,
  Bot,
  FileEdit,
  Terminal,
  Search,
  FolderSearch,
  Globe,
  Wrench,
  Settings2,
  ChevronRight,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react"
import { useMemo, useRef, useEffect, useState } from "react"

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

// Model usage breakdown component
function ModelUsageBar({ modelUsage, totalTokens }: { modelUsage: Record<string, number>; totalTokens: number }) {
  const sortedModels = Object.entries(modelUsage)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  if (totalTokens === 0) return null

  return (
    <div className="space-y-2">
      {sortedModels.map(([model, tokens]) => {
        const percentage = (tokens / totalTokens) * 100
        return (
          <div key={model} className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-muted-foreground truncate max-w-[120px]" title={model}>
                {model}
              </span>
              <span className="font-mono">{percentage.toFixed(0)}%</span>
            </div>
            <div className="h-1 bg-white/5 overflow-hidden">
              <div
                className="h-full bg-white/40"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

// Agent/Model tree component
function AgentModelTree({ messages }: { messages: Array<{ info: { role: string; modelID?: string; agent?: string; parentID?: string } }> }) {
  const tree = useMemo(() => {
    const agentMap = new Map<string, { model?: string; count: number; children: string[] }>()
    
    messages.forEach((msg) => {
      if (msg.info.role === "assistant" && msg.info.agent) {
        const agent = msg.info.agent
        const existing = agentMap.get(agent) || { model: msg.info.modelID, count: 0, children: [] }
        existing.count++
        if (msg.info.modelID) existing.model = msg.info.modelID
        agentMap.set(agent, existing)
      }
    })

    return Array.from(agentMap.entries()).map(([name, data]) => ({
      name,
      model: data.model,
      count: data.count,
    }))
  }, [messages])

  if (tree.length === 0) return <span className="text-muted-foreground text-xs">No agents used</span>

  return (
    <div className="space-y-1">
      {tree.map((agent) => (
        <div key={agent.name} className="text-xs">
          <div className="flex items-center gap-1.5">
            <ChevronRight className="size-3 text-white/40" />
            <span className="text-white/80">{agent.name}</span>
            <span className="text-muted-foreground">({agent.count})</span>
          </div>
          {agent.model && (
            <div className="ml-4 text-[10px] text-muted-foreground">
              {agent.model}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function SessionPage() {
  const params = useParams()
  const sessionId = params.id as string
  const scrollRef = useRef<HTMLDivElement>(null)

  const { sessions } = useSessions()
  const { messages, isLoading, refresh } = useSessionMessages(sessionId)
  const usage = useSessionUsage(sessionId)
  const { providers } = useProviders()
  const { primaryAgents } = useAgents()
  
  const [selectedModel, setSelectedModel] = useState<{ providerID: string; modelID: string } | null>(null)
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  
  const { sendMessage, isSending, error: sendError } = useSendMessage({
    sessionId,
    onSuccess: () => {
      refresh()
    },
  })

  const session = sessions.find((s) => s.id === sessionId)

  // Calculate model usage breakdown
  const modelUsage = useMemo(() => {
    const usage: Record<string, number> = {}
    messages.forEach((msg) => {
      if (msg.info.role === "assistant" && msg.info.modelID && msg.info.tokens) {
        const model = msg.info.modelID
        const tokens = (msg.info.tokens.input || 0) + (msg.info.tokens.output || 0)
        usage[model] = (usage[model] || 0) + tokens
      }
    })
    return usage
  }, [messages])

  const totalTokens = Object.values(modelUsage).reduce((a, b) => a + b, 0)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Handle message sending with model/agent
  const handleSend = async (message: string, options?: { agent?: string }) => {
    await sendMessage(message, {
      ...(selectedModel && { model: selectedModel }),
      ...(options?.agent && { agent: options.agent }),
      ...(!options?.agent && selectedAgent && { agent: selectedAgent }),
    })
  }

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
        actions={
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="lg:hidden p-2 text-muted-foreground hover:text-foreground"
          >
            {showSidebar ? <PanelRightClose className="size-4" /> : <PanelRightOpen className="size-4" />}
          </button>
        }
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Messages */}
        <div className="flex-1 flex flex-col min-w-0">
          <ScrollArea className="flex-1 p-4 md:p-6" ref={scrollRef}>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No messages yet. Start a conversation below!
              </div>
            ) : (
              <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto">
                {groupedMessages.map((group, idx) => (
                  <div key={idx} className="space-y-3 md:space-y-4">
                    {/* User Message */}
                    {group.user && (
                      <div className="flex gap-2 md:gap-3">
                        <div className="size-6 md:size-8 bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                          <User className="size-3 md:size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[9px] md:text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                            User
                          </div>
                          <div className="bg-card border border-border p-3 md:p-4">
                            {group.user.parts.map((part) => {
                              if (part.type === "text") {
                                return (
                                  <p key={part.id} className="text-xs md:text-sm whitespace-pre-wrap break-words">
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
                      <div className="flex gap-2 md:gap-3">
                        <div className="size-6 md:size-8 bg-white/10 border border-white/20 text-white flex items-center justify-center shrink-0">
                          <Bot className="size-3 md:size-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1 md:gap-2 mb-1">
                            <span className="text-[9px] md:text-[10px] uppercase tracking-wider text-muted-foreground">
                              Assistant
                            </span>
                            {group.assistant.info.modelID && (
                              <Badge variant="outline" className="text-[8px] md:text-[9px]">
                                {group.assistant.info.modelID}
                              </Badge>
                            )}
                            {group.assistant.info.tokens && (
                              <span className="text-[8px] md:text-[9px] text-muted-foreground">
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
                                    className="bg-card border border-border p-3 md:p-4"
                                  >
                                    <p className="text-xs md:text-sm whitespace-pre-wrap break-words">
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
                                    className="bg-muted/50 border border-border p-2 md:p-3 font-mono text-[10px] md:text-xs"
                                  >
                                    <div className="flex items-center gap-2 text-white/70">
                                      {icon}
                                      <span className="uppercase tracking-wider">
                                        {toolName}
                                      </span>
                                    </div>
                                    {inputStr && (
                                      <pre className="mt-2 text-[10px] md:text-[11px] text-muted-foreground overflow-x-auto">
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
                                    className="bg-white/5 border border-white/10 p-2 md:p-3"
                                  >
                                    <div className="flex items-center gap-2 text-white/60 text-[10px] md:text-xs uppercase tracking-wider mb-1">
                                      <Bot className="size-3" />
                                      Sub-Agent: {part.agent as string}
                                    </div>
                                    <p className="text-xs md:text-sm text-muted-foreground">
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

          {/* Chat Input */}
          <div className="border-t border-border bg-card p-3 md:p-4">
            <div className="max-w-4xl mx-auto">
              {sendError && (
                <div className="mb-2 md:mb-3 px-3 md:px-4 py-2 bg-destructive/10 border border-destructive/30 text-destructive text-xs md:text-sm">
                  Error: {sendError.message}
                </div>
              )}
              
              {/* Model/Agent Selection Toggle */}
              <div className="mb-2 md:mb-3 flex items-center justify-between flex-wrap gap-2">
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="text-[10px] md:text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
                >
                  <Settings2 className="size-3" />
                  {showSettings ? "Hide" : "Show"} Settings
                </button>
                {(selectedModel || selectedAgent) && (
                  <div className="flex items-center gap-2 text-[10px] md:text-xs flex-wrap">
                    {selectedModel && (
                      <span className="px-2 py-1 bg-white/5 border border-white/20 text-white/80">
                        {selectedModel.modelID}
                      </span>
                    )}
                    {selectedAgent && (
                      <span className="px-2 py-1 bg-white/5 border border-white/20 text-white/80">
                        {selectedAgent}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Settings Panel */}
              {showSettings && (
                <div className="mb-2 md:mb-3 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 p-2 md:p-3 bg-muted/50 border border-border">
                  {/* Model Selection */}
                  <div>
                    <label className="text-[9px] md:text-[10px] uppercase tracking-wider text-muted-foreground mb-1 md:mb-1.5 block">
                      Model
                    </label>
                    <select
                      value={selectedModel ? `${selectedModel.providerID}/${selectedModel.modelID}` : ""}
                      onChange={(e) => {
                        if (!e.target.value) {
                          setSelectedModel(null)
                          return
                        }
                        const [providerID, modelID] = e.target.value.split("/")
                        setSelectedModel({ providerID, modelID })
                      }}
                      className="w-full bg-card border border-border px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm focus:outline-none focus:border-white/50 transition-colors"
                    >
                      <option value="">Default</option>
                      {providers.map((provider) =>
                        provider.models.map((model) => (
                          <option
                            key={`${provider.id}/${model.id}`}
                            value={`${provider.id}/${model.id}`}
                          >
                            {provider.id}/{model.id}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {/* Agent Selection */}
                  <div>
                    <label className="text-[9px] md:text-[10px] uppercase tracking-wider text-muted-foreground mb-1 md:mb-1.5 block">
                      Agent
                    </label>
                    <select
                      value={selectedAgent || ""}
                      onChange={(e) => setSelectedAgent(e.target.value || null)}
                      className="w-full bg-card border border-border px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm focus:outline-none focus:border-white/50 transition-colors"
                    >
                      <option value="">Default</option>
                      {primaryAgents.map((agent) => (
                        <option key={agent.name} value={agent.name}>
                          {agent.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <ChatInput
                onSend={handleSend}
                disabled={isSending || isLoading}
                placeholder="Type a message... (@ to mention agent)"
                agents={primaryAgents}
              />
            </div>
          </div>
        </div>

        {/* Sidebar - Usage Stats (hidden on mobile, toggleable) */}
        <aside className={`
          ${showSidebar ? 'absolute inset-y-0 right-0 z-10' : 'hidden'} 
          lg:relative lg:block
          w-64 md:w-72 border-l border-border bg-card p-3 md:p-4 space-y-3 md:space-y-4 overflow-y-auto
        `}>
          {/* Close button on mobile */}
          <button
            onClick={() => setShowSidebar(false)}
            className="lg:hidden absolute top-2 right-2 p-1 text-muted-foreground hover:text-foreground"
          >
            <PanelRightClose className="size-4" />
          </button>

          <DataPanel title="MODEL_USAGE">
            <ModelUsageBar modelUsage={modelUsage} totalTokens={totalTokens} />
          </DataPanel>

          <DataPanel title="TOKEN_USAGE">
            <div className="space-y-1.5 md:space-y-2">
              <div className="flex justify-between text-[10px] md:text-xs">
                <span className="text-muted-foreground">Input</span>
                <span className="font-mono">{formatTokens(usage.input)}</span>
              </div>
              <div className="flex justify-between text-[10px] md:text-xs">
                <span className="text-muted-foreground">Output</span>
                <span className="font-mono">{formatTokens(usage.output)}</span>
              </div>
              <div className="flex justify-between text-[10px] md:text-xs">
                <span className="text-muted-foreground">Reasoning</span>
                <span className="font-mono">{formatTokens(usage.reasoning)}</span>
              </div>
              <div className="flex justify-between text-[10px] md:text-xs">
                <span className="text-muted-foreground">Cache Read</span>
                <span className="font-mono">{formatTokens(usage.cacheRead)}</span>
              </div>
              <div className="flex justify-between text-[10px] md:text-xs">
                <span className="text-muted-foreground">Cache Write</span>
                <span className="font-mono">{formatTokens(usage.cacheWrite)}</span>
              </div>
              <div className="border-t border-border pt-1.5 md:pt-2 mt-1.5 md:mt-2">
                <div className="flex justify-between text-[10px] md:text-xs">
                  <span className="text-muted-foreground">Est. Cost</span>
                  <span className="font-mono text-white">{formatCost(usage.cost)}</span>
                </div>
              </div>
            </div>
          </DataPanel>

          <DataPanel title="AGENTS_USED">
            <AgentModelTree messages={messages} />
          </DataPanel>

          <DataPanel title="SESSION_INFO">
            <div className="space-y-1.5 md:space-y-2 text-[10px] md:text-xs">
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
