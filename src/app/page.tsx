"use client"

import { Header } from "@/components/layout/header"
import { MetricCard } from "@/components/ui/metric-card"
import { DataPanel, DataGrid, DataCell } from "@/components/ui/data-panel"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StatusIndicator } from "@/components/ui/status-indicator"
import { useSessions } from "@/hooks/use-sessions"
import { useAgents } from "@/hooks/use-agents"
import { MessageSquare, Bot, Cpu, DollarSign, Zap, Clock } from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const { sessions, isLoading: sessionsLoading } = useSessions()
  const { agents, subAgents, primaryAgents, isLoading: agentsLoading } = useAgents()

  // Calculate some stats
  const activeSessions = sessions.filter((s) => !s.time?.archived).length
  const recentSessions = sessions.slice(0, 5)

  return (
    <div className="flex flex-col h-full">
      <Header title="Dashboard" subtitle="System Overview" />

      <div className="flex-1 p-6 space-y-6">
        {/* Status Banner */}
        <DataPanel title="SYS_STATUS" subtitle="LIVE">
          <DataGrid columns={4}>
            <DataCell label="Sessions" value={activeSessions} valueClassName="text-primary" />
            <DataCell label="Agents" value={agents.length} />
            <DataCell label="Sub-Agents" value={subAgents.length} valueClassName="text-muted-foreground" />
            <DataCell
              label="Status"
              value={
                <StatusIndicator status="idle" showDot pulse>
                  Idle
                </StatusIndicator>
              }
            />
          </DataGrid>
        </DataPanel>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Active Sessions"
            value={activeSessions}
            subValue={`${sessions.length} total`}
            icon={<MessageSquare className="size-5" />}
          />
          <MetricCard
            label="Available Agents"
            value={primaryAgents.length}
            subValue={`${subAgents.length} sub-agents`}
            icon={<Bot className="size-5" />}
          />
          <MetricCard
            label="Models Online"
            value="--"
            subValue="Connect to view"
            icon={<Cpu className="size-5" />}
          />
          <MetricCard
            label="Est. Cost Today"
            value="$0.00"
            subValue="No usage tracked"
            icon={<DollarSign className="size-5" />}
            trend="neutral"
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Sessions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Sessions</CardTitle>
                <Link href="/sessions" className="text-[10px] text-primary uppercase tracking-wider hover:underline">
                  View All
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {sessionsLoading ? (
                <div className="p-4 text-sm text-muted-foreground">Loading...</div>
              ) : recentSessions.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">No sessions yet</div>
              ) : (
                <ul className="divide-y divide-border">
                  {recentSessions.map((session) => (
                    <li key={session.id}>
                      <Link
                        href={`/sessions/${session.id}`}
                        className="flex items-center justify-between p-4 hover:bg-accent transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="size-8 bg-muted border border-border flex items-center justify-center">
                            <MessageSquare className="size-4 text-muted-foreground" />
                          </div>
                          <div>
                            <div className="text-sm font-medium">
                              {session.title || `Session ${session.id.slice(0, 8)}`}
                            </div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                              {new Date(session.time.created).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <Badge variant="muted">
                          {session.time.archived ? "Archived" : "Active"}
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Active Agents */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Agents</CardTitle>
                <Link href="/agents" className="text-[10px] text-primary uppercase tracking-wider hover:underline">
                  View All
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {agentsLoading ? (
                <div className="p-4 text-sm text-muted-foreground">Loading...</div>
              ) : primaryAgents.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">No agents available</div>
              ) : (
                <ul className="divide-y divide-border">
                  {primaryAgents.slice(0, 5).map((agent) => (
                    <li
                      key={agent.name}
                      className="flex items-center justify-between p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="size-8 border border-border flex items-center justify-center"
                          style={{
                            backgroundColor: agent.color ? `${agent.color}20` : undefined,
                            borderColor: agent.color || undefined,
                          }}
                        >
                          <Bot
                            className="size-4"
                            style={{ color: agent.color || undefined }}
                          />
                        </div>
                        <div>
                          <div className="text-sm font-medium uppercase tracking-wider">
                            {agent.name}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {agent.description?.slice(0, 40) || "No description"}
                            {agent.description && agent.description.length > 40 && "..."}
                          </div>
                        </div>
                      </div>
                      <Badge variant={agent.mode === "primary" ? "accent" : "outline"}>
                        {agent.mode}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Footer */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card border border-border p-4 flex items-center gap-3">
            <Zap className="size-5 text-cyber" />
            <div>
              <div className="text-lg font-bold tabular-nums">--</div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                Tokens/min
              </div>
            </div>
          </div>
          <div className="bg-card border border-border p-4 flex items-center gap-3">
            <Clock className="size-5 text-muted-foreground" />
            <div>
              <div className="text-lg font-bold tabular-nums">--</div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                Avg Response
              </div>
            </div>
          </div>
          <div className="bg-card border border-border p-4 flex items-center gap-3">
            <Cpu className="size-5 text-muted-foreground" />
            <div>
              <div className="text-lg font-bold tabular-nums">{agents.length}</div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                Total Agents
              </div>
            </div>
          </div>
          <div className="bg-card border border-border p-4 flex items-center gap-3">
            <MessageSquare className="size-5 text-muted-foreground" />
            <div>
              <div className="text-lg font-bold tabular-nums">{sessions.length}</div>
              <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                Total Sessions
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
