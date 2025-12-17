"use client"

import { useParams } from "next/navigation"
import { useMemo, useRef, useEffect, useState } from "react"
import {
  Bot,
  FileEdit,
  Terminal,
  Search,
  FolderSearch,
  Globe,
  Wrench,
  Settings2,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react"
import { Header } from "@/components/layout/header"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ChatInput } from "@/components/ui/chat-input"
import { ToolCall, SubtaskCall } from "@/components/ui/tool-call"
import { ResizablePanel } from "@/components/ui/resizable-panel"
import { 
  MessageAvatar, 
  MessageHeader, 
  MessageContent, 
  MessageText,
  StreamingIndicator 
} from "@/components/ui/message"
import { SessionSidebarContent } from "@/components/ui/session-sidebar"
import { useSessionMessages, useSessionUsage } from "@/hooks/use-session-messages"
import { useSessions } from "@/hooks/use-sessions"
import { useSendMessage } from "@/hooks/use-send-message"
import { useProviders } from "@/hooks/use-providers"
import { useAgents } from "@/hooks/use-agents"
import { useCommands } from "@/hooks/use-commands"
import { useStreamingMessage } from "@/hooks/use-streaming-message"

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

export default function SessionPage() {
  const params = useParams()
  const sessionId = params.id as string
  const scrollRef = useRef<HTMLDivElement>(null)

  const { sessions } = useSessions()
  const { messages, isLoading, refresh } = useSessionMessages(sessionId)
  const usage = useSessionUsage(sessionId)
  const { providers } = useProviders()
  const { agents, primaryAgents } = useAgents()
  const { commands } = useCommands()

  const { isStreaming, streamingText } = useStreamingMessage({
    sessionId,
    onMessageUpdate: refresh,
  })
  
  const [selectedModel, setSelectedModel] = useState<{ providerID: string; modelID: string } | null>(null)
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  
  const { sendMessage, isSending, error: sendError } = useSendMessage({
    sessionId,
    onSuccess: refresh,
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

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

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
                        <MessageAvatar role="user" />
                        <div className="flex-1 min-w-0">
                          <MessageHeader role="user" />
                          <MessageContent>
                            {group.user.parts.map((part) => {
                              if (part.type === "text") {
                                return <MessageText key={part.id} text={part.text as string} />
                              }
                              return null
                            })}
                          </MessageContent>
                        </div>
                      </div>
                    )}

                    {/* Assistant Message */}
                    {group.assistant && (
                      <div className="flex gap-2 md:gap-3">
                        <MessageAvatar role="assistant" />
                        <div className="flex-1 min-w-0">
                          <MessageHeader
                            role="assistant"
                            modelID={group.assistant.info.modelID}
                            tokens={group.assistant.info.tokens}
                          />
                          <div className="space-y-2">
                            {group.assistant.parts.map((part) => {
                              if (part.type === "text") {
                                return (
                                  <MessageContent key={part.id}>
                                    <MessageText text={part.text as string} />
                                  </MessageContent>
                                )
                              }
                              if (part.type === "tool") {
                                const toolPart = part as unknown as {
                                  id: string
                                  tool: string
                                  state: {
                                    status: "pending" | "running" | "completed" | "error"
                                    input?: Record<string, unknown>
                                    output?: string
                                    error?: string
                                  }
                                }
                                const toolName = toolPart.tool || "tool"
                                const icon = toolIcons[toolName] || <Wrench className="size-3" />
                                const status = toolPart.state.status === "pending" || toolPart.state.status === "running" 
                                  ? "pending" 
                                  : toolPart.state.status === "error" 
                                    ? "error" 
                                    : "success"
                                return (
                                  <ToolCall
                                    key={part.id}
                                    name={toolName}
                                    icon={icon}
                                    input={toolPart.state.input}
                                    output={toolPart.state.status === "error" ? toolPart.state.error : toolPart.state.output}
                                    status={status}
                                  />
                                )
                              }
                              if (part.type === "subtask") {
                                return (
                                  <SubtaskCall
                                    key={part.id}
                                    agent={part.agent as string}
                                    description={part.description as string}
                                    prompt={part.prompt as string}
                                  />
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

                {/* Streaming indicator */}
                {(isStreaming || isSending) && (
                  <StreamingIndicator isSending={isSending} streamingText={streamingText} />
                )}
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
                          <option key={`${provider.id}/${model.id}`} value={`${provider.id}/${model.id}`}>
                            {provider.id}/{model.id}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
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
                placeholder="Type a message... (@ for agents, / for commands)"
                agents={agents}
                commands={commands}
              />
            </div>
          </div>
        </div>

        {/* Mobile sidebar overlay */}
        {showSidebar && (
          <div 
            className="fixed inset-0 bg-black/50 z-10 lg:hidden"
            onClick={() => setShowSidebar(false)}
          />
        )}

        {/* Mobile Sidebar */}
        <aside className={`
          fixed inset-y-0 right-0 z-20 w-72 border-l border-border bg-card p-3 overflow-y-auto transform transition-transform duration-200
          ${showSidebar ? 'translate-x-0' : 'translate-x-full'}
          lg:hidden
        `}>
          <button
            onClick={() => setShowSidebar(false)}
            className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-foreground"
          >
            <PanelRightClose className="size-4" />
          </button>
          <div className="pt-8">
            <SessionSidebarContent
              modelUsage={modelUsage}
              totalTokens={totalTokens}
              usage={usage}
              messages={messages}
              session={session}
              compact
            />
          </div>
        </aside>

        {/* Desktop Sidebar */}
        <ResizablePanel
          side="right"
          defaultWidth={280}
          minWidth={220}
          maxWidth={400}
          storageKey="session-right-panel"
          className="border-l border-border bg-card"
        >
          <div className="h-full overflow-y-auto p-3 md:p-4 pt-10">
            <SessionSidebarContent
              modelUsage={modelUsage}
              totalTokens={totalTokens}
              usage={usage}
              messages={messages}
              session={session}
            />
          </div>
        </ResizablePanel>
      </div>
    </div>
  )
}
