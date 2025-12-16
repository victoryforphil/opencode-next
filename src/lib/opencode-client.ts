import { createOpencodeClient, type OpencodeClient } from "@opencode-ai/sdk/v2/client"

// Environment variable for OpenCode server URL
const OPENCODE_SERVER_URL = process.env.NEXT_PUBLIC_OPENCODE_URL || "http://localhost:4000"

// Singleton client instance
let clientInstance: OpencodeClient | null = null

export function getOpencodeClient(): OpencodeClient {
  if (!clientInstance) {
    clientInstance = createOpencodeClient({
      baseUrl: OPENCODE_SERVER_URL,
    })
  }
  return clientInstance
}

export function getServerUrl(): string {
  return OPENCODE_SERVER_URL
}

// Type exports for convenience
export type { OpencodeClient }
