"use client"

import { Header } from "@/components/layout/header"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DataPanel, DataGrid, DataCell } from "@/components/ui/data-panel"
import { useAgents } from "@/hooks/use-agents"
import { Bot, Zap, Shield, Wrench } from "lucide-react"

export default function AgentsPage() {
  const { agents, primaryAgents, subAgents, allModeAgents, isLoading } = useAgents()

  return (
    <div className="flex flex-col h-full">
      <Header title="Agents" subtitle={`${agents.length} available`} />

      <div className="flex-1 p-6 space-y-6">
        {/* Summary Panel */}
        <DataPanel title="AGENT_STATUS" subtitle="OVERVIEW">
          <DataGrid columns={4}>
            <DataCell
              label="Primary"
              value={primaryAgents.length}
              valueClassName="text-primary"
            />
            <DataCell
              label="Sub-Agents"
              value={subAgents.length}
              valueClassName="text-muted-foreground"
            />
            <DataCell label="All Mode" value={allModeAgents.length} />
            <DataCell label="Total" value={agents.length} />
          </DataGrid>
        </DataPanel>

        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading agents...
          </div>
        ) : (
          <>
            {/* Primary Agents */}
            {primaryAgents.length > 0 && (
              <section>
                <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <Zap className="size-3 text-primary" />
                  Primary Agents
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {primaryAgents.map((agent) => (
                    <AgentCard key={agent.name} agent={agent} />
                  ))}
                </div>
              </section>
            )}

            {/* Sub-Agents */}
            {subAgents.length > 0 && (
              <section>
                <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <Bot className="size-3 text-muted-foreground" />
                  Sub-Agents
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {subAgents.map((agent) => (
                    <AgentCard key={agent.name} agent={agent} />
                  ))}
                </div>
              </section>
            )}

            {/* All Mode Agents */}
            {allModeAgents.length > 0 && (
              <section>
                <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <Shield className="size-3" />
                  All Mode Agents
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allModeAgents.map((agent) => (
                    <AgentCard key={agent.name} agent={agent} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}

interface AgentCardProps {
  agent: {
    name: string
    description?: string
    mode?: string
    color?: string
    model?: {
      modelID: string
      providerID: string
    }
    tools?: Record<string, boolean>
    native?: boolean
  }
}

function AgentCard({ agent }: AgentCardProps) {
  const enabledTools = agent.tools
    ? Object.entries(agent.tools)
        .filter(([, enabled]) => enabled)
        .map(([name]) => name)
    : []

  return (
    <Card className="hover-border-glow">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div
            className="size-10 border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: agent.color ? `${agent.color}20` : "var(--muted)",
              borderColor: agent.color || "var(--border)",
            }}
          >
            <Bot
              className="size-5"
              style={{ color: agent.color || "var(--muted-foreground)" }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm truncate">{agent.name}</CardTitle>
              {agent.native && (
                <Badge variant="accent" className="text-[8px]">
                  Native
                </Badge>
              )}
            </div>
            <CardDescription className="line-clamp-2 mt-1">
              {agent.description || "No description available"}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Mode Badge */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
            Mode:
          </span>
          <Badge
            variant={
              agent.mode === "primary"
                ? "accent"
                : agent.mode === "subagent"
                ? "muted"
                : "outline"
            }
          >
            {agent.mode || "unknown"}
          </Badge>
        </div>

        {/* Model Info */}
        {agent.model && (
          <div className="flex items-center gap-2">
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
              Model:
            </span>
            <span className="text-xs font-mono truncate">
              {agent.model.modelID}
            </span>
          </div>
        )}

        {/* Tools */}
        {enabledTools.length > 0 && (
          <div>
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1">
              <Wrench className="size-3" />
              Tools ({enabledTools.length})
            </div>
            <div className="flex flex-wrap gap-1">
              {enabledTools.slice(0, 6).map((tool) => (
                <Badge key={tool} variant="muted" className="text-[8px]">
                  {tool}
                </Badge>
              ))}
              {enabledTools.length > 6 && (
                <Badge variant="muted" className="text-[8px]">
                  +{enabledTools.length - 6}
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
