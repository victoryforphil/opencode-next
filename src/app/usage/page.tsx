"use client"

import { Header } from "@/components/layout/header"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { DataPanel, DataGrid, DataCell } from "@/components/ui/data-panel"
import { Badge } from "@/components/ui/badge"
import { useSessions } from "@/hooks/use-sessions"
import { useSessionMessages } from "@/hooks/use-session-messages"
import { calculateModelUsage, type ModelUsage } from "@/hooks/use-model-usage"
import { BarChart3, Cpu, DollarSign, Zap } from "lucide-react"
import { useState, useEffect } from "react"

function formatTokens(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

function formatCost(cost: number): string {
  if (cost < 0.01) return `$${cost.toFixed(4)}`
  return `$${cost.toFixed(2)}`
}

export default function UsagePage() {
  const { sessions, isLoading: sessionsLoading } = useSessions()
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [allUsage, setAllUsage] = useState<ModelUsage[]>([])
  const [isCalculating, setIsCalculating] = useState(false)

  // Get messages for selected session or calculate aggregate
  const { messages } = useSessionMessages(selectedSessionId)

  // Calculate usage when messages change
  useEffect(() => {
    if (messages.length > 0) {
      const usage = calculateModelUsage(messages)
      setAllUsage(usage)
    }
  }, [messages])

  // Calculate totals
  const totals = allUsage.reduce(
    (acc, usage) => {
      acc.input += usage.input
      acc.output += usage.output
      acc.reasoning += usage.reasoning
      acc.cacheRead += usage.cacheRead
      acc.cacheWrite += usage.cacheWrite
      acc.cost += usage.cost
      acc.messages += usage.messageCount
      return acc
    },
    {
      input: 0,
      output: 0,
      reasoning: 0,
      cacheRead: 0,
      cacheWrite: 0,
      cost: 0,
      messages: 0,
    }
  )

  return (
    <div className="flex flex-col h-full">
      <Header title="Usage Analytics" subtitle="Token & Cost Tracking" />

      <div className="flex-1 p-6 space-y-6">
        {/* Session Selector */}
        <div className="flex items-center gap-4">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
            Select Session:
          </span>
          <select
            className="bg-card border border-border px-3 py-2 text-sm font-mono"
            value={selectedSessionId || ""}
            onChange={(e) => setSelectedSessionId(e.target.value || null)}
          >
            <option value="">-- Select a session --</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.title || `Session ${session.id.slice(0, 8)}`}
              </option>
            ))}
          </select>
        </div>

        {/* Summary Panel */}
        <DataPanel title="USAGE_SUMMARY" subtitle={selectedSessionId ? "SESSION" : "ALL"}>
          <DataGrid columns={4}>
            <DataCell
              label="Total Input"
              value={formatTokens(totals.input)}
              valueClassName="text-cyber"
            />
            <DataCell
              label="Total Output"
              value={formatTokens(totals.output)}
              valueClassName="text-warning"
            />
            <DataCell label="Reasoning" value={formatTokens(totals.reasoning)} />
            <DataCell
              label="Est. Cost"
              value={formatCost(totals.cost)}
              valueClassName="text-cyber"
            />
          </DataGrid>
        </DataPanel>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 bg-cyber/20 border border-cyber/50 flex items-center justify-center">
                <Zap className="size-5 text-cyber" />
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums">
                  {formatTokens(totals.input + totals.output)}
                </div>
                <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                  Total Tokens
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 bg-muted border border-border flex items-center justify-center">
                <BarChart3 className="size-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums">{totals.messages}</div>
                <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                  Messages
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 bg-muted border border-border flex items-center justify-center">
                <Cpu className="size-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums">{allUsage.length}</div>
                <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                  Models Used
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="size-10 bg-cyber/20 border border-cyber/50 flex items-center justify-center">
                <DollarSign className="size-5 text-cyber" />
              </div>
              <div>
                <div className="text-2xl font-bold tabular-nums text-cyber">
                  {formatCost(totals.cost)}
                </div>
                <div className="text-[9px] text-muted-foreground uppercase tracking-widest">
                  Total Cost
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Usage by Model */}
        <Card>
          <CardHeader>
            <CardTitle>Usage by Model</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!selectedSessionId ? (
              <div className="p-6 text-center text-muted-foreground">
                Select a session to view usage breakdown
              </div>
            ) : allUsage.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                No usage data for this session
              </div>
            ) : (
              <div className="divide-y divide-border">
                {allUsage.map((usage) => (
                  <div
                    key={`${usage.providerId}:${usage.modelId}`}
                    className="p-4 hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 bg-muted border border-border flex items-center justify-center">
                          <Cpu className="size-4 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{usage.displayName}</div>
                          <div className="text-[10px] text-muted-foreground font-mono">
                            {usage.providerId}/{usage.modelId}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-cyber tabular-nums">
                          {formatCost(usage.cost)}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {usage.messageCount} messages
                        </div>
                      </div>
                    </div>

                    {/* Token Breakdown Bar */}
                    <div className="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-sm font-bold tabular-nums">
                          {formatTokens(usage.input)}
                        </div>
                        <div className="text-[9px] text-muted-foreground uppercase">
                          Input
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold tabular-nums">
                          {formatTokens(usage.output)}
                        </div>
                        <div className="text-[9px] text-muted-foreground uppercase">
                          Output
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold tabular-nums">
                          {formatTokens(usage.reasoning)}
                        </div>
                        <div className="text-[9px] text-muted-foreground uppercase">
                          Reasoning
                        </div>
                      </div>
                      <div>
                        <div className="text-sm font-bold tabular-nums">
                          {formatTokens(usage.cacheRead + usage.cacheWrite)}
                        </div>
                        <div className="text-[9px] text-muted-foreground uppercase">
                          Cache
                        </div>
                      </div>
                    </div>

                    {/* Visual Bar */}
                    <div className="mt-3 h-2 bg-muted flex overflow-hidden">
                      <div
                        className="bg-cyber h-full"
                        style={{
                          width: `${
                            (usage.input / (usage.input + usage.output + usage.reasoning)) *
                            100
                          }%`,
                        }}
                      />
                      <div
                        className="bg-warning h-full"
                        style={{
                          width: `${
                            (usage.output / (usage.input + usage.output + usage.reasoning)) *
                            100
                          }%`,
                        }}
                      />
                      <div
                        className="bg-primary h-full"
                        style={{
                          width: `${
                            (usage.reasoning /
                              (usage.input + usage.output + usage.reasoning)) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
