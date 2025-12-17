"use client"

import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { Send, Loader2, Bot, Slash } from "lucide-react"
import { Button } from "./button"

interface Agent {
  name: string
  description?: string
  color?: string
}

interface Command {
  name: string
  description?: string
  agent?: string
  template: string
}

type PopupType = "agent" | "command" | null

interface ChatInputProps {
  onSend: (message: string, options?: { agent?: string }) => Promise<void>
  disabled?: boolean
  placeholder?: string
  agents?: Agent[]
  commands?: Command[]
}

export function ChatInput({
  onSend,
  disabled = false,
  placeholder = "Type a message... (@ for agents, / for commands)",
  agents = [],
  commands = [],
}: ChatInputProps) {
  const [message, setMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [popupType, setPopupType] = useState<PopupType>(null)
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [cursorPosition, setCursorPosition] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)

  // Filter agents based on query
  const filteredAgents = useMemo(() => {
    if (!query) return agents
    const q = query.toLowerCase()
    return agents.filter(
      (agent) =>
        agent.name.toLowerCase().includes(q) ||
        agent.description?.toLowerCase().includes(q)
    )
  }, [agents, query])

  // Filter commands based on query
  const filteredCommands = useMemo(() => {
    if (!query) return commands
    const q = query.toLowerCase()
    return commands.filter(
      (cmd) =>
        cmd.name.toLowerCase().includes(q) ||
        cmd.description?.toLowerCase().includes(q)
    )
  }, [commands, query])

  // Get current popup items
  const popupItems = popupType === "agent" ? filteredAgents : filteredCommands
  const popupLabel = popupType === "agent" ? "Select an agent" : "Select a command"

  // Reset selected index when filtered items change
  useEffect(() => {
    setSelectedIndex(0)
  }, [filteredAgents, filteredCommands, popupType])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [message])

  // Scroll selected item into view
  useEffect(() => {
    if (popupRef.current && popupType) {
      const selectedEl = popupRef.current.querySelector(`[data-index="${selectedIndex}"]`)
      selectedEl?.scrollIntoView({ block: "nearest" })
    }
  }, [selectedIndex, popupType])

  // Detect @ mentions or / commands
  const detectTrigger = useCallback((text: string, cursorPos: number): { type: PopupType; startIndex: number; query: string } | null => {
    const textBeforeCursor = text.slice(0, cursorPos)
    
    // Check for @ mention
    const lastAtIndex = textBeforeCursor.lastIndexOf("@")
    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.slice(lastAtIndex + 1)
      // Check if there's a space between @ and cursor (meaning mention is complete)
      if (!textAfterAt.includes(" ") && !textAfterAt.includes("\n")) {
        // Check if @ is at start or preceded by space/newline
        if (lastAtIndex === 0 || text[lastAtIndex - 1] === " " || text[lastAtIndex - 1] === "\n") {
          return { type: "agent", startIndex: lastAtIndex, query: textAfterAt }
        }
      }
    }

    // Check for / command (only at start of message)
    if (text.startsWith("/")) {
      const spaceIndex = text.indexOf(" ")
      if (spaceIndex === -1 || cursorPos <= spaceIndex) {
        // Still typing the command
        return { type: "command", startIndex: 0, query: text.slice(1, cursorPos) }
      }
    }

    return null
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newMessage = e.target.value
    const newCursorPos = e.target.selectionStart
    setMessage(newMessage)
    setCursorPosition(newCursorPos)

    const trigger = detectTrigger(newMessage, newCursorPos)
    if (trigger) {
      setQuery(trigger.query)
      setPopupType(trigger.type)
    } else {
      setPopupType(null)
      setQuery("")
    }
  }

  const insertAgent = useCallback((agent: Agent) => {
    const trigger = detectTrigger(message, cursorPosition)
    if (!trigger || trigger.type !== "agent") return

    const beforeMention = message.slice(0, trigger.startIndex)
    const afterCursor = message.slice(cursorPosition)
    const newMessage = `${beforeMention}@${agent.name} ${afterCursor}`

    setMessage(newMessage)
    setPopupType(null)
    setQuery("")

    // Focus and set cursor position after the inserted agent name
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPos = trigger.startIndex + agent.name.length + 2 // +2 for @ and space
        textareaRef.current.focus()
        textareaRef.current.setSelectionRange(newCursorPos, newCursorPos)
      }
    }, 0)
  }, [message, cursorPosition, detectTrigger])

  const insertCommand = useCallback((command: Command) => {
    // Replace the entire message with the command template
    // The template might have placeholders like {message}
    let newMessage = `/${command.name} `
    
    setMessage(newMessage)
    setPopupType(null)
    setQuery("")

    // Focus and set cursor at end
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus()
        textareaRef.current.setSelectionRange(newMessage.length, newMessage.length)
      }
    }, 0)
  }, [])

  const handleItemSelect = useCallback((index: number) => {
    if (popupType === "agent" && filteredAgents[index]) {
      insertAgent(filteredAgents[index])
    } else if (popupType === "command" && filteredCommands[index]) {
      insertCommand(filteredCommands[index])
    }
  }, [popupType, filteredAgents, filteredCommands, insertAgent, insertCommand])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || isSending || disabled) return

    // Extract agent from message if @mentioned at start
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

    // Handle /command messages - extract command and pass rest as message
    if (cleanMessage.startsWith("/")) {
      const spaceIndex = cleanMessage.indexOf(" ")
      if (spaceIndex !== -1) {
        const cmdName = cleanMessage.slice(1, spaceIndex)
        const matchedCmd = commands.find(c => c.name.toLowerCase() === cmdName.toLowerCase())
        if (matchedCmd) {
          // Use the command's agent if specified
          if (matchedCmd.agent) {
            agent = matchedCmd.agent
          }
          cleanMessage = cleanMessage.slice(spaceIndex + 1).trim()
        }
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
    if (popupType && popupItems.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev < popupItems.length - 1 ? prev + 1 : 0
        )
        return
      }
      if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : popupItems.length - 1
        )
        return
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault()
        handleItemSelect(selectedIndex)
        return
      }
      if (e.key === "Escape") {
        e.preventDefault()
        setPopupType(null)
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
      {/* Autocomplete Popup */}
      {popupType && popupItems.length > 0 && (
        <div
          ref={popupRef}
          className="absolute bottom-full left-0 right-0 mb-1 bg-card border border-border shadow-lg max-h-64 overflow-y-auto z-50"
        >
          <div className="p-1.5 border-b border-border sticky top-0 bg-card">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {popupLabel}
            </span>
          </div>
          {popupType === "agent" && filteredAgents.map((agent, index) => (
            <button
              key={agent.name}
              type="button"
              data-index={index}
              onClick={() => insertAgent(agent)}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors ${
                index === selectedIndex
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
                    {agent.description.slice(0, 60)}
                    {agent.description.length > 60 && "..."}
                  </div>
                )}
              </div>
            </button>
          ))}
          {popupType === "command" && filteredCommands.map((cmd, index) => (
            <button
              key={cmd.name}
              type="button"
              data-index={index}
              onClick={() => insertCommand(cmd)}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-colors ${
                index === selectedIndex
                  ? "bg-accent"
                  : "hover:bg-accent/50"
              }`}
            >
              <Slash className="size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium font-mono">/{cmd.name}</div>
                {cmd.description && (
                  <div className="text-[10px] text-muted-foreground truncate">
                    {cmd.description.slice(0, 60)}
                    {cmd.description.length > 60 && "..."}
                  </div>
                )}
                {cmd.agent && (
                  <div className="text-[9px] text-muted-foreground/60">
                    agent: {cmd.agent}
                  </div>
                )}
              </div>
            </button>
          ))}
          {popupItems.length === 0 && (
            <div className="px-3 py-2 text-xs text-muted-foreground">
              No matches found
            </div>
          )}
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
