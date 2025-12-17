"use client"

import { useMemo, useState } from "react"
import { ChevronRight, ChevronDown, Bot } from "lucide-react"
import { DataPanel } from "./data-panel"
import { formatTokens, formatCost, cn } from "@/lib/utils"

// Types
interface SessionUsage {
  input: number
  output: number
  reasoning: number
  cacheRead: number
  cacheWrite: number
  cost: number
}

interface Session {
  id: string
  title?: string
  time: {
    created: number
    updated: number
  }
}

// Model usage breakdown component
interface ModelUsageBarProps {
  modelUsage: Record<string, number>
  totalTokens: number
}

export function ModelUsageBar({ modelUsage, totalTokens }: ModelUsageBarProps) {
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

// Token usage panel content
interface TokenUsageProps {
  usage: SessionUsage
  compact?: boolean
}

export function TokenUsage({ usage, compact = false }: TokenUsageProps) {
  const textSize = compact ? "text-[10px]" : "text-[10px] md:text-xs"
  
  return (
    <div className={cn("space-y-1.5", !compact && "md:space-y-2")}>
      <div className={cn("flex justify-between", textSize)}>
        <span className="text-muted-foreground">Input</span>
        <span className="font-mono">{formatTokens(usage.input)}</span>
      </div>
      <div className={cn("flex justify-between", textSize)}>
        <span className="text-muted-foreground">Output</span>
        <span className="font-mono">{formatTokens(usage.output)}</span>
      </div>
      <div className={cn("flex justify-between", textSize)}>
        <span className="text-muted-foreground">Reasoning</span>
        <span className="font-mono">{formatTokens(usage.reasoning)}</span>
      </div>
      {!compact && (
        <>
          <div className={cn("flex justify-between", textSize)}>
            <span className="text-muted-foreground">Cache Read</span>
            <span className="font-mono">{formatTokens(usage.cacheRead)}</span>
          </div>
          <div className={cn("flex justify-between", textSize)}>
            <span className="text-muted-foreground">Cache Write</span>
            <span className="font-mono">{formatTokens(usage.cacheWrite)}</span>
          </div>
        </>
      )}
      <div className={cn("border-t border-border pt-1.5", !compact && "md:pt-2 mt-1.5 md:mt-2")}>
        <div className={cn("flex justify-between", textSize)}>
          <span className="text-muted-foreground">Est. Cost</span>
          <span className="font-mono text-white">{formatCost(usage.cost)}</span>
        </div>
      </div>
    </div>
  )
}

// Agent tree node type
interface AgentNode {
  name: string
  model?: string
  count: number
  children: AgentNode[]
}

// Single agent row with expand/collapse and nested children
function AgentRow({ node, depth = 0 }: { node: AgentNode; depth?: number }) {
  const [isExpanded, setIsExpanded] = useState(depth === 0)
  const hasChildren = node.children.length > 0
  const hasDetails = !!node.model || hasChildren

  return (
    <div className="text-xs">
      <button
        onClick={() => hasDetails && setIsExpanded(!isExpanded)}
        className={cn(
          "flex items-center gap-1.5 w-full text-left py-0.5",
          hasDetails && "hover:bg-white/5 cursor-pointer"
        )}
        style={{ paddingLeft: `${depth * 12}px` }}
        disabled={!hasDetails}
      >
        {hasDetails ? (
          isExpanded ? (
            <ChevronDown className="size-3 text-white/40 shrink-0" />
          ) : (
            <ChevronRight className="size-3 text-white/40 shrink-0" />
          )
        ) : (
          <div className="size-3 shrink-0" />
        )}
        <Bot className="size-3 text-muted-foreground shrink-0" />
        <span className="text-white/80">{node.name}</span>
        <span className="text-muted-foreground">({node.count})</span>
      </button>
      {isExpanded && (
        <>
          {node.model && (
            <div 
              className="text-[10px] text-muted-foreground flex items-center gap-1.5 py-0.5"
              style={{ paddingLeft: `${(depth + 1) * 12 + 16}px` }}
            >
              <span className="text-white/30">model:</span> {node.model}
            </div>
          )}
          {node.children.map((child) => (
            <AgentRow key={child.name} node={child} depth={depth + 1} />
          ))}
        </>
      )}
    </div>
  )
}

// Message type for the tree builder
interface TreeMessage {
  info: {
    id: string
    role: string
    modelID?: string
    agent?: string
    parentID?: string
  }
  parts: Array<{
    id: string
    type: string
    agent?: string
    description?: string
    [key: string]: unknown
  }>
}

// Agent tree component
interface AgentTreeProps {
  messages: TreeMessage[]
}

export function AgentTree({ messages }: AgentTreeProps) {
  const tree = useMemo(() => {
    const messageAgentMap = new Map<string, string>()
    const agentStats = new Map<string, { model?: string; count: number; parentAgent?: string }>()
    
    messages.forEach((msg) => {
      if (msg.info.role === "assistant" && msg.info.agent) {
        messageAgentMap.set(msg.info.id, msg.info.agent)
        
        const existing = agentStats.get(msg.info.agent) || { count: 0 }
        existing.count++
        if (msg.info.modelID) existing.model = msg.info.modelID
        
        if (msg.info.parentID) {
          const parentAgent = messageAgentMap.get(msg.info.parentID)
          if (parentAgent && parentAgent !== msg.info.agent) {
            existing.parentAgent = parentAgent
          }
        }
        
        agentStats.set(msg.info.agent, existing)
      }
    })
    
    messages.forEach((msg) => {
      if (msg.info.role === "assistant" && msg.info.agent) {
        const parentAgentName = msg.info.agent
        msg.parts.forEach((part) => {
          if (part.type === "subtask" && part.agent) {
            const childAgentName = part.agent as string
            const childStats = agentStats.get(childAgentName)
            if (childStats && !childStats.parentAgent) {
              childStats.parentAgent = parentAgentName
            }
          }
        })
      }
    })
    
    const rootAgents: AgentNode[] = []
    const agentNodeMap = new Map<string, AgentNode>()
    
    agentStats.forEach((stats, name) => {
      agentNodeMap.set(name, {
        name,
        model: stats.model,
        count: stats.count,
        children: [],
      })
    })
    
    agentStats.forEach((stats, name) => {
      const node = agentNodeMap.get(name)!
      if (stats.parentAgent) {
        const parentNode = agentNodeMap.get(stats.parentAgent)
        if (parentNode) {
          parentNode.children.push(node)
        } else {
          rootAgents.push(node)
        }
      } else {
        rootAgents.push(node)
      }
    })
    
    return rootAgents
  }, [messages])

  if (tree.length === 0) {
    return <span className="text-muted-foreground text-xs">No agents used</span>
  }

  return (
    <div className="space-y-0.5">
      {tree.map((agent) => (
        <AgentRow key={agent.name} node={agent} />
      ))}
    </div>
  )
}

// Session info panel content
interface SessionInfoProps {
  session?: Session | null
  messageCount: number
  compact?: boolean
}

export function SessionInfo({ session, messageCount, compact = false }: SessionInfoProps) {
  const textSize = compact ? "text-[10px]" : "text-[10px] md:text-xs"
  
  return (
    <div className={cn("space-y-1.5", !compact && "md:space-y-2", textSize)}>
      <div className="flex justify-between">
        <span className="text-muted-foreground">Messages</span>
        <span className="font-mono">{messageCount}</span>
      </div>
      {!compact && (
        <>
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
        </>
      )}
    </div>
  )
}

// Full session sidebar component
interface SessionSidebarProps {
  modelUsage: Record<string, number>
  totalTokens: number
  usage: SessionUsage
  messages: TreeMessage[]
  session?: Session | null
  compact?: boolean
}

export function SessionSidebarContent({
  modelUsage,
  totalTokens,
  usage,
  messages,
  session,
  compact = false,
}: SessionSidebarProps) {
  return (
    <div className={cn("space-y-3", !compact && "md:space-y-4")}>
      <DataPanel title="MODEL_USAGE">
        <ModelUsageBar modelUsage={modelUsage} totalTokens={totalTokens} />
      </DataPanel>

      <DataPanel title="TOKEN_USAGE">
        <TokenUsage usage={usage} compact={compact} />
      </DataPanel>

      {!compact && (
        <DataPanel title="AGENTS_USED">
          <AgentTree messages={messages} />
        </DataPanel>
      )}

      <DataPanel title="SESSION_INFO">
        <SessionInfo session={session} messageCount={messages.length} compact={compact} />
      </DataPanel>
    </div>
  )
}
