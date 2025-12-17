import { NextRequest, NextResponse } from "next/server"

// Server-side env (not exposed to browser)
const OPENCODE_SERVER_URL = process.env.OPENCODE_SERVER_URL || "http://localhost:5001"

// Paths that should be handled as SSE streams
const SSE_PATHS = ["/event", "/global/event"]

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  const pathname = "/" + path.join("/")
  const url = new URL(pathname, OPENCODE_SERVER_URL)
  
  // Forward query params
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.set(key, value)
  })

  // Check if this is an SSE endpoint
  const isSSE = SSE_PATHS.some(p => pathname === p || pathname.startsWith(p + "/"))
  
  if (isSSE) {
    return handleSSE(url.toString(), request)
  }

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    })

    // Handle empty responses
    const text = await response.text()
    const data = text ? JSON.parse(text) : null
    
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    console.error("Proxy error:", error)
    return NextResponse.json(
      { error: "Failed to connect to OpenCode server" },
      { status: 502 }
    )
  }
}

async function handleSSE(url: string, request: NextRequest) {
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
      // @ts-expect-error - duplex is required for streaming but not in types
      duplex: "half",
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${response.status}` },
        { status: response.status }
      )
    }

    if (!response.body) {
      return NextResponse.json(
        { error: "No response body" },
        { status: 502 }
      )
    }

    // Create a TransformStream to pass through the SSE data
    const { readable, writable } = new TransformStream()
    
    // Pipe the upstream response to the client
    const writer = writable.getWriter()
    const reader = response.body.getReader()
    
    // Handle client disconnect
    const abortController = new AbortController()
    request.signal.addEventListener("abort", () => {
      abortController.abort()
      reader.cancel()
      writer.close().catch(() => {})
    })

    // Stream data in background
    ;(async () => {
      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          await writer.write(value)
        }
      } catch (err) {
        // Client disconnected or other error
        if (!(err instanceof Error && err.name === "AbortError")) {
          console.error("SSE stream error:", err)
        }
      } finally {
        try {
          await writer.close()
        } catch {
          // Already closed
        }
      }
    })()

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no", // Disable nginx buffering
      },
    })
  } catch (error) {
    console.error("SSE proxy error:", error)
    return NextResponse.json(
      { error: "Failed to connect to OpenCode server for SSE" },
      { status: 502 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  const pathname = "/" + path.join("/")
  const url = new URL(pathname, OPENCODE_SERVER_URL)

  try {
    const body = await request.json().catch(() => ({}))
    
    const response = await fetch(url.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    // Handle empty responses (204, 201, etc.)
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return new NextResponse(null, { status: response.status })
    }

    const text = await response.text()
    const data = text ? JSON.parse(text) : null
    
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    console.error("Proxy error:", error)
    return NextResponse.json(
      { error: "Failed to connect to OpenCode server" },
      { status: 502 }
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  const pathname = "/" + path.join("/")
  const url = new URL(pathname, OPENCODE_SERVER_URL)

  try {
    const response = await fetch(url.toString(), {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return new NextResponse(null, { status: 204 })
    }

    const text = await response.text()
    const data = text ? JSON.parse(text) : null
    
    return NextResponse.json(data, { status: response.status })
  } catch (error) {
    console.error("Proxy error:", error)
    return NextResponse.json(
      { error: "Failed to connect to OpenCode server" },
      { status: 502 }
    )
  }
}
