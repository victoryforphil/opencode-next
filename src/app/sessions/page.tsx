"use client"

import { Header } from "@/components/layout/header"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StatusIndicator } from "@/components/ui/status-indicator"
import { useSessions } from "@/hooks/use-sessions"
import { MessageSquare, Plus, Trash2, Clock, Hash } from "lucide-react"
import Link from "next/link"

export default function SessionsPage() {
  const { sessions, isLoading, createSession, deleteSession, refresh } = useSessions()

  const handleNewSession = async () => {
    try {
      await createSession()
    } catch (error) {
      console.error("Failed to create session:", error)
    }
  }

  const handleDelete = async (e: React.MouseEvent, sessionId: string) => {
    e.preventDefault()
    e.stopPropagation()
    if (confirm("Delete this session?")) {
      try {
        await deleteSession(sessionId)
      } catch (error) {
        console.error("Failed to delete session:", error)
      }
    }
  }

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Sessions"
        subtitle={`${sessions.length} total`}
        onRefresh={refresh}
        actions={
          <Button variant="cyber" size="sm" onClick={handleNewSession}>
            <Plus className="size-3" />
            New Session
          </Button>
        }
      />

      <div className="flex-1 p-6">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12">
            <div className="size-16 mx-auto mb-4 bg-muted border border-border flex items-center justify-center">
              <MessageSquare className="size-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-medium mb-2">No Sessions Yet</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Create a new session to start chatting with OpenCode
            </p>
            <Button variant="cyber" onClick={handleNewSession}>
              <Plus className="size-4" />
              Create Session
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.map((session) => (
              <Link key={session.id} href={`/sessions/${session.id}`}>
                <Card className="h-full hover-cyber-glow cursor-pointer transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="size-10 bg-muted border border-border flex items-center justify-center">
                          <MessageSquare className="size-5 text-muted-foreground" />
                        </div>
                        <div>
                          <CardTitle className="text-sm">
                            {session.title || `Session ${session.id.slice(0, 8)}`}
                          </CardTitle>
                          <div className="flex items-center gap-2 mt-1">
                            <Hash className="size-3 text-muted-foreground" />
                            <span className="text-[10px] text-muted-foreground font-mono">
                              {session.id.slice(0, 12)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="opacity-0 group-hover:opacity-100 hover:text-destructive"
                        onClick={(e) => handleDelete(e, session.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <Clock className="size-3" />
                        <span>{new Date(session.time.created).toLocaleString()}</span>
                      </div>
                      <StatusIndicator
                        status={session.time.archived ? "idle" : "success"}
                        showDot
                      >
                        {session.time.archived ? "Archived" : "Active"}
                      </StatusIndicator>
                    </div>
                    {session.summary && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div>
                            <div className="text-sm font-bold text-cyber">+{session.summary.additions || 0}</div>
                            <div className="text-[9px] text-muted-foreground uppercase">Added</div>
                          </div>
                          <div>
                            <div className="text-sm font-bold text-destructive">-{session.summary.deletions || 0}</div>
                            <div className="text-[9px] text-muted-foreground uppercase">Removed</div>
                          </div>
                          <div>
                            <div className="text-sm font-bold">{session.summary.files || 0}</div>
                            <div className="text-[9px] text-muted-foreground uppercase">Files</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
