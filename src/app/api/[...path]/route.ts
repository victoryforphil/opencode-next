import { NextRequest, NextResponse } from "next/server"

// Server-side env (not exposed to browser)
const OPENCODE_SERVER_URL = process.env.OPENCODE_SERVER_URL || "http://localhost:5001"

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
  request: NextRequest,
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
