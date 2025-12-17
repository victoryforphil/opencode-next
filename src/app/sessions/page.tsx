"use client"

import { Header } from "@/components/layout/header"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusIndicator } from "@/components/ui/status-indicator"
import { useSessions } from "@/hooks/use-sessions"
import { MessageSquare, Plus, Trash2, Clock } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function SessionsPage() {
  const router = useRouter()
  const { sessions, isLoading, createSession, deleteSession, refresh } = useSessions()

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
          <Button variant="accent" size="sm" onClick={handleNewSession}>
            <Plus className="size-3" />
            New Session
          </Button>
        }
      />

      <div className="flex-1 p-4 md:p-6">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground text-sm">Loading sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12">
            <div className="size-12 mx-auto mb-4 bg-muted border border-border flex items-center justify-center">
              <MessageSquare className="size-6 text-muted-foreground" />
            </div>
            <h2 className="text-base font-medium mb-2">No Sessions Yet</h2>
            <p className="text-xs text-muted-foreground mb-4">
              Create a new session to start chatting with OpenCode
            </p>
            <Button variant="accent" size="sm" onClick={handleNewSession}>
              <Plus className="size-3" />
              Create Session
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sessions.map((session) => (
              <Link key={session.id} href={`/sessions/${session.id}`}>
                <Card className="h-full hover-accent-glow cursor-pointer transition-all group">
                  <CardHeader className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <MessageSquare className="size-4 text-muted-foreground shrink-0" />
                        <div className="min-w-0">
                          <CardTitle className="text-xs truncate">
                            {session.title || `Session ${session.id.slice(0, 8)}`}
                          </CardTitle>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {session.id.slice(0, 8)}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="opacity-0 group-hover:opacity-100 hover:text-destructive shrink-0 size-6"
                        onClick={(e) => handleDelete(e, session.id)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 pt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <Clock className="size-3" />
                        <span>{new Date(session.time.created).toLocaleDateString()}</span>
                      </div>
                      <StatusIndicator
                        status={session.time.archived ? "idle" : "success"}
                        showDot
                      >
                        {session.time.archived ? "Archived" : "Active"}
                      </StatusIndicator>
                    </div>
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
