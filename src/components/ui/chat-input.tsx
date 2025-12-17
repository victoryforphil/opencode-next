"use client"

import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { Send, Loader2, Bot } from "lucide-react"
import { Button } from "./button"

interface Agent {
  name: string
  description?: string
  color?: string
}

interface ChatInputProps {
  onSend: (message: string, options?: { agent?: string }) => Promise<void>
  disabled?: boolean
  placeholder?: string
  agents?: Agent[]
}

export function ChatInput({ 
  onSend, 
  disabled = false, 
  placeholder = "Type a message... (use @ to mention an agent)",
  agents = []
}: ChatInputProps) {
  const [message, setMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [showAgentPopup, setShowAgentPopup] = useState(false)
  const [agentQuery, setAgentQuery] = useState("")
  const [selectedAgentIndex, setSelectedAgentIndex] = useState(0)
  const [cursorPosition, setCursorPosition] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)

  // Filter agents based on query
  const filteredAgents = useMemo(() => {
    if (!agentQuery) return agents
    const query = agentQuery.toLowerCase()
    return agents.filter(
      (agent) =>
        agent.name.toLowerCase().includes(query) ||
        agent.description?.toLowerCase().includes(query)
    )
  }, [agents, agentQuery])

  // Reset selected index when filtered agents change
  useEffect(() => {
    setSelectedAgentIndex(0)
  }, [filteredAgents])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [message])

  // Detect @ mentions
  const detectAtMention = useCallback((text: string, cursorPos: number) => {
    // Find the @ symbol before cursor
    const textBeforeCursor = text.slice(0, cursorPos)
    const lastAtIndex = textBeforeCursor.lastIndexOf("@")
    
    if (lastAtIndex === -1) return null
    
    // Check if there's a space between @ and cursor (meaning mention is complete)
    const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1)
    if (textAfterAt.includes(" ")) return null
    
    // Check if @ is at start or preceded by space
    if (lastAtIndex > 0 && text[lastAtIndex - 1] !== " " && text[lastAtIndex - 1] !== "\n") {
      return null
    }
    
    return {
      startIndex: lastAtIndex,
      query: textAfterAt,
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newMessage = e.target.value
    const newCursorPos = e.target.selectionStart
    setMessage(newMessage)
    setCursorPosition(newCursorPos)

    const mention = detectAtMention(newMessage, newCursorPos)
    if (mention) {
      setAgentQuery(mention.query)
      setShowAgentPopup(true)
    } else {
      setShowAgentPopup(false)
      setAgentQuery("")
    }
  }

  const insertAgent = useCallback((agent: Agent) => {
    const mention = detectAtMention(message, cursorPosition)
    if (!mention) return

    const beforeMention = message.slice(0, mention.startIndex)
    const afterCursor = message.slice(cursorPosition)
    const newMessage = `${beforeMention}@${agent.name} ${afterCursor}`
    
    setMessage(newMessage)
    setShowAgentPopup(false)
    setAgentQuery("")
    
    // Focus and set cursor position after the inserted agent name
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = mention.startIndex + agent.name.length + 2 // +2 for @ and space
        textareaRef.current.focus()
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
      }
    }, 0)
  }, [message, cursorPosition, detectAtMention])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || isSending || disabled) return

    // Extract agent from message if @mentioned
    const agentMatch = message.match(/^@(\w+)\s+/)
    let agent: string | undefined
    let cleanMessage = message.trim()
    
    if (agentMatch) {
      const mentionedAgent = agents.find(
        (a) => a.name.toLowerCase() === agentMatch[1].toLowerCase()
      )
      if (mentionedAgent) {
        agent = mentionedAgent.name
        cleanMessage = message.slice(agentMatch[0].length).trim()
      }
    }

    setIsSending(true)
    try {
      await onSend(cleanMessage, agent ? { agent } : undefined)
      setMessage("")
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto"
      }
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showAgentPopup && filteredAgents.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedAgentIndex((prev) => 
          prev < filteredAgents.length - 1 ? prev + 1 : 0
        )
        return
      }
      if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedAgentIndex((prev) => 
          prev > 0 ? prev - 1 : filteredAgents.length - 1
        )
        return
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault()
        insertAgent(filteredAgents[selectedAgentIndex])
        return
      }
      if (e.key === "Escape") {
        e.preventDefault()
        setShowAgentPopup(false)
        return
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      {/* Agent Autocomplete Popup */}
      {showAgentPopup && filteredAgents.length > 0 && (
        <div
          ref={popupRef}
          className="absolute bottom-full left-0 right-0 mb-1 bg-card border border-border shadow-lg max-h-48 overflow-y-auto z-50"
        >
          <div className="p-1.5 border-b border-border">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Select an agent
            </span>
          </div>
          {filteredAgents.map((agent, index) => (
            <button
              key={agent.name}
              type="button"
              onClick={() => insertAgent(agent)}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors ${
                index === selectedAgentIndex
                  ? "bg-accent"
                  : "hover:bg-accent/50"
              }`}
            >
              <Bot
                className="size-4 shrink-0"
                style={{ color: agent.color || undefined }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium">{agent.name}</div>
                {agent.description && (
                  <div className="text-[10px] text-muted-foreground truncate">
                    {agent.description.slice(0, 50)}
                    {agent.description.length > 50 && "..."}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2 items-end">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled || isSending}
            rows={1}
            className="w-full resize-none bg-card border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed max-h-[150px] overflow-y-auto"
            style={{ minHeight: "42px" }}
          />
        </div>
        <Button
          type="submit"
          disabled={!message.trim() || isSending || disabled}
          size="sm"
          className="h-[42px] px-3"
        >
          {isSending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
        </Button>
      </div>
    </form>
  )
}
