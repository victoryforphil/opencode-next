"use client"

import { Header } from "@/components/layout/header"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useSessions } from "@/hooks/use-sessions"
import { useAgents } from "@/hooks/use-agents"
import { MessageSquare, Bot, Plus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const router = useRouter()
  const { sessions, isLoading: sessionsLoading, createSession } = useSessions()
  const { primaryAgents, subAgents, isLoading: agentsLoading } = useAgents()

  const activeSessions = sessions.filter((s) => !s.time?.archived).length
  const recentSessions = sessions.slice(0, 5)

  const handleNewSession = async () => {
    try {
      const session = await createSession()
      if (session?.id) {
        router.push(`/sessions/${session.id}`)
      }
    } catch (error) {
      console.error("Failed to create session:", error)
    }
  }

  return (
    <div className="flex flex-col h-full">
      <Header 
        title="Dashboard" 
        actions={
          <Button variant="accent" size="sm" onClick={handleNewSession}>
            <Plus className="size-3" />
            New Session
          </Button>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4 md:space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-card border border-border p-3 md:p-4">
            <div className="text-2xl md:text-3xl font-bold tabular-nums">{activeSessions}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
              Active Sessions
            </div>
          </div>
          <div className="bg-card border border-border p-3 md:p-4">
            <div className="text-2xl md:text-3xl font-bold tabular-nums">{sessions.length}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
              Total Sessions
            </div>
          </div>
          <div className="bg-card border border-border p-3 md:p-4">
            <div className="text-2xl md:text-3xl font-bold tabular-nums">{primaryAgents.length}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
              Primary Agents
            </div>
          </div>
          <div className="bg-card border border-border p-3 md:p-4">
            <div className="text-2xl md:text-3xl font-bold tabular-nums">{subAgents.length}</div>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">
              Sub-Agents
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Recent Sessions */}
          <Card>
            <CardHeader className="py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Recent Sessions</CardTitle>
                <Link href="/sessions" className="text-[10px] text-muted-foreground hover:text-foreground uppercase tracking-wider">
                  View All
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {sessionsLoading ? (
                <div className="p-4 text-xs text-muted-foreground">Loading...</div>
              ) : recentSessions.length === 0 ? (
                <div className="p-4 text-center">
                  <p className="text-xs text-muted-foreground mb-3">No sessions yet</p>
                  <Button variant="accent" size="sm" onClick={handleNewSession}>
                    <Plus className="size-3" />
                    Create Session
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {recentSessions.map((session) => (
                    <li key={session.id}>
                      <Link
                        href={`/sessions/${session.id}`}
                        className="flex items-center justify-between p-3 hover:bg-accent transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <MessageSquare className="size-4 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">
                              {session.title || `Session ${session.id.slice(0, 8)}`}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              {new Date(session.time.created).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <Badge variant="muted" className="shrink-0 ml-2">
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
            <CardHeader className="py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Primary Agents</CardTitle>
                <Link href="/agents" className="text-[10px] text-muted-foreground hover:text-foreground uppercase tracking-wider">
                  View All
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {agentsLoading ? (
                <div className="p-4 text-xs text-muted-foreground">Loading...</div>
              ) : primaryAgents.length === 0 ? (
                <div className="p-4 text-xs text-muted-foreground">No agents available</div>
              ) : (
                <ul className="divide-y divide-border">
                  {primaryAgents.slice(0, 5).map((agent) => (
                    <li
                      key={agent.name}
                      className="flex items-center justify-between p-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Bot
                          className="size-4 shrink-0"
                          style={{ color: agent.color || undefined }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium uppercase tracking-wider truncate">
                            {agent.name}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {agent.description?.slice(0, 30) || "No description"}
                            {agent.description && agent.description.length > 30 && "..."}
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline" className="shrink-0 ml-2">
                        {agent.mode}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
