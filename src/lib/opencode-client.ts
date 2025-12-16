import { createOpencodeClient, type OpencodeClient } from "@opencode-ai/sdk/v2/client"

// Use the local API proxy (requests go through Next.js server)
// The actual OpenCode server URL is configured server-side via OPENCODE_SERVER_URL env var
function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    // Client-side: use relative URL to hit our API proxy
    return "/api"
  }
  // Server-side: use the actual OpenCode server URL
  return process.env.OPENCODE_SERVER_URL || "http://localhost:5001"
}

// Singleton client instance
let clientInstance: OpencodeClient | null = null

export function getOpencodeClient(): OpencodeClient {
  if (!clientInstance) {
    clientInstance = createOpencodeClient({
      baseUrl: getApiBaseUrl(),
    })
  }
  return clientInstance
}

export function getServerUrl(): string {
  return process.env.NEXT_PUBLIC_DISPLAY_SERVER_URL || process.env.OPENCODE_SERVER_URL || "http://localhost:5001"
}

// Type exports for convenience
export type { OpencodeClient }
