"use client"

import { Header } from "@/components/layout/header"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DataPanel } from "@/components/ui/data-panel"
import { useState, useEffect } from "react"
import { getServerUrl } from "@/lib/opencode-client"
import { ExternalLink, Server, Info, Palette } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

export default function SettingsPage() {
  const [serverUrl, setServerUrl] = useState("")

  useEffect(() => {
    setServerUrl(getServerUrl())
  }, [])

  return (
    <div className="flex flex-col h-full">
      <Header title="Settings" subtitle="Configuration" />

      <div className="flex-1 p-6 space-y-6 max-w-2xl">
        {/* Theme Preference */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="size-4 text-muted-foreground" />
              <CardTitle>Appearance</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-3">
                Theme
              </label>
              <div className="flex items-center gap-4">
                <ThemeToggle />
                <span className="text-xs text-muted-foreground">
                  Choose light, dark, or system preference
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Server Configuration */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Server className="size-4 text-muted-foreground" />
              <CardTitle>OpenCode Server</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-2">
                Server URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={serverUrl}
                  readOnly
                  className="flex-1 bg-muted border border-border px-3 py-2 text-sm font-mono"
                />
                <Button variant="outline" size="sm" asChild>
                  <a href={serverUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                Set via NEXT_PUBLIC_OPENCODE_URL environment variable
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Info Panel */}
        <DataPanel title="SYSTEM_INFO">
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Version</span>
              <span className="font-mono">0.1.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Framework</span>
              <span className="font-mono">Next.js 15</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Runtime</span>
              <span className="font-mono">Bun</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Theme</span>
              <span className="font-mono">Light / Dark</span>
            </div>
          </div>
        </DataPanel>

        {/* About */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Info className="size-4 text-muted-foreground" />
              <CardTitle>About</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              NextCode Dashboard is a web interface for monitoring and interacting with
              OpenCode AI coding agent sessions. Features include session management,
              agent monitoring, and usage analytics.
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <a
                  href="https://github.com/victoryforphil/opencode-next"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                  <ExternalLink className="size-3 ml-1" />
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a
                  href="https://opencode.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  OpenCode
                  <ExternalLink className="size-3 ml-1" />
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
