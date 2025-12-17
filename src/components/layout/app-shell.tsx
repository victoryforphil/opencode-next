"use client"

import { useState } from "react"
import { Menu, Terminal } from "lucide-react"
import { Sidebar } from "./sidebar"
import Link from "next/link"

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 h-12 bg-background border-b border-border flex items-center justify-between px-4 z-30 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1.5 text-muted-foreground hover:text-foreground"
        >
          <Menu className="size-5" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <Terminal className="size-4 text-primary" />
          <span className="text-sm font-bold uppercase tracking-wider">OpenCode</span>
        </Link>
        <div className="w-8" /> {/* Spacer for balance */}
      </div>

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <main className="flex-1 overflow-auto dot-grid pt-12 lg:pt-0">
        {children}
      </main>
    </div>
  )
}
