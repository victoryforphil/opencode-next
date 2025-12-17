"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface DayData {
  date: string
  input: number
  output: number
  reasoning: number
  cost: number
  sessions: number
  messages: number
}

interface DailyUsageChartProps {
  data: DayData[]
  className?: string
}

export function DailyUsageChart({ data, className }: DailyUsageChartProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const formatTokens = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
    return value.toString()
  }

  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            className="text-xs"
            stroke="currentColor"
          />
          <YAxis
            tickFormatter={formatTokens}
            className="text-xs"
            stroke="currentColor"
          />
          <Tooltip
            formatter={(value, name) => [
              formatTokens((value as number) ?? 0),
              String(name).charAt(0).toUpperCase() + String(name).slice(1),
            ]}
            labelFormatter={(dateStr) => new Date(dateStr).toLocaleDateString()}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.375rem",
              color: "hsl(var(--card-foreground))",
            }}
          />
          <Bar
            dataKey="input"
            stackId="tokens"
            fill="hsl(var(--primary))"
            name="Input Tokens"
          />
          <Bar
            dataKey="output"
            stackId="tokens"
            fill="hsl(var(--muted-foreground))"
            name="Output Tokens"
          />
          <Bar
            dataKey="reasoning"
            stackId="tokens"
            fill="hsl(var(--primary))"
            name="Reasoning Tokens"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

interface CostTrendChartProps {
  data: DayData[]
  className?: string
}

export function CostTrendChart({ data, className }: CostTrendChartProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  const formatCost = (cost: number) => {
    if (cost < 0.01) return `$${cost.toFixed(4)}`
    return `$${cost.toFixed(2)}`
  }

  // Calculate cumulative cost
  const cumulativeData = data.reduce((acc, day, index) => {
    const cumulative = index === 0 ? day.cost : acc[index - 1].cumulative + day.cost
    acc.push({
      ...day,
      cumulative,
    })
    return acc
  }, [] as Array<DayData & { cumulative: number }>)

  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={cumulativeData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <defs>
            <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            className="text-xs"
            stroke="currentColor"
          />
          <YAxis
            tickFormatter={formatCost}
            className="text-xs"
            stroke="currentColor"
          />
          <Tooltip
            formatter={(value) => [formatCost((value as number) ?? 0), "Cumulative Cost"]}
            labelFormatter={(dateStr) => new Date(dateStr).toLocaleDateString()}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.375rem",
              color: "hsl(var(--card-foreground))",
            }}
          />
          <Area
            type="monotone"
            dataKey="cumulative"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fill="url(#costGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

interface ModelUsage {
  modelId: string
  providerId: string
  displayName: string
  input: number
  output: number
  reasoning: number
  cost: number
  messageCount: number
}

interface ModelDistributionChartProps {
  data: ModelUsage[]
  className?: string
}

export function ModelDistributionChart({ data, className }: ModelDistributionChartProps) {
  // Calculate total tokens for percentage
  const totalTokens = data.reduce((sum, model) => sum + model.input + model.output + model.reasoning, 0)
  
  // Prepare data with percentages, limit to top 6 models
  const chartData = data
    .slice(0, 6)
    .map((model, index) => ({
      name: model.displayName,
      value: model.input + model.output + model.reasoning,
      percentage: ((model.input + model.output + model.reasoning) / totalTokens * 100).toFixed(1),
      color: `hsl(${(index * 60) % 360}, 70%, 50%)` // Generate colors
    }))

  const COLORS = [
    "hsl(var(--primary))",
    "hsl(var(--muted-foreground))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
    "#8b5cf6"
  ]

  const formatTokens = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
    return value.toString()
  }

  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={120}
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [formatTokens((value as number) ?? 0), "Tokens"]}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.375rem",
              color: "hsl(var(--card-foreground))",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}