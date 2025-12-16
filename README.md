# OpenCode Next

A dark cyber/milpunk themed web dashboard for [OpenCode](https://opencode.ai) AI coding agent.

## Features

- **Dashboard**: System overview with metrics and quick stats
- **Sessions**: View and manage OpenCode chat sessions
- **Agents**: Browse available agents (primary and sub-agents)
- **Usage Analytics**: Track token usage and costs by model type
- **Dark Cyber Theme**: Military-punk inspired UI with sharp edges and terminal aesthetics

## Tech Stack

- **Next.js 15** (App Router)
- **React 19**
- **Tailwind CSS v4** with custom cyber theme
- **shadcn/ui** components (modified)
- **Bun** runtime/package manager
- **@opencode-ai/sdk** for API integration
- **SWR** for data fetching

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed
- OpenCode server running (default: `http://localhost:4000`)

### Installation

```bash
# Clone the repository
git clone https://github.com/victoryforphil/opencode-next.git
cd opencode-next

# Install dependencies
bun install

# Copy environment file
cp .env.example .env.local

# Edit .env.local to point to your OpenCode server
# NEXT_PUBLIC_OPENCODE_URL=http://localhost:4000
```

### Development

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
bun run build
```

## Configuration

| Environment Variable | Description | Default |
|---------------------|-------------|---------|
| `NEXT_PUBLIC_OPENCODE_URL` | URL of OpenCode server | `http://localhost:4000` |

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Dashboard
│   ├── sessions/           # Sessions list & detail
│   ├── agents/             # Agents overview
│   ├── usage/              # Usage analytics
│   └── settings/           # Configuration
├── components/
│   ├── ui/                 # Reusable cyber UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── data-panel.tsx  # HUD-style info panel
│   │   ├── metric-card.tsx
│   │   ├── terminal-text.tsx
│   │   └── ...
│   └── layout/
│       ├── sidebar.tsx
│       └── header.tsx
├── hooks/                  # React hooks
│   ├── use-sessions.ts
│   ├── use-agents.ts
│   └── use-model-usage.ts
└── lib/
    ├── opencode-client.ts  # SDK client
    └── utils.ts            # Utilities
```

## Theme

The UI uses a dark cyber/milpunk aesthetic inspired by military HUDs:

- **Colors**: Pure black background, white text hierarchy, cyber green (#00ffaa) accents
- **Typography**: DM Sans + JetBrains Mono, uppercase tracking
- **Borders**: Sharp 2px radius, subtle white/10 borders
- **Patterns**: Dot grids, glass morphism, terminal-style panels

## License

MIT
