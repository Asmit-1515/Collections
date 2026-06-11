"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"

const portfolioData = [
  { name: "Retail Loans", value: 35, amount: "₹8.7 Cr" },
  { name: "Credit Cards", value: 28, amount: "₹6.9 Cr" },
  { name: "Personal Loans", value: 22, amount: "₹5.5 Cr" },
  { name: "Auto Loans", value: 10, amount: "₹2.5 Cr" },
  { name: "Other", value: 5, amount: "₹1.2 Cr" },
]

const COLORS = [
  "oklch(0.35 0.08 260)", // Navy (primary)
  "oklch(0.6 0.17 160)",  // Emerald (accent)
  "oklch(0.5 0.02 250)",  // Slate
  "oklch(0.65 0.15 85)",  // Amber
  "oklch(0.45 0.03 250)", // Muted slate
]

const chartConfig = {
  retail: { label: "Retail Loans", color: COLORS[0] },
  credit: { label: "Credit Cards", color: COLORS[1] },
  personal: { label: "Personal Loans", color: COLORS[2] },
  auto: { label: "Auto Loans", color: COLORS[3] },
  other: { label: "Other", color: COLORS[4] },
}

export function PortfolioOverview() {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-foreground">
          Portfolio Distribution
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Breakdown by loan category
        </p>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <ChartContainer config={chartConfig} className="h-48 w-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={portfolioData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {portfolioData.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload
                      return (
                        <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
                          <p className="text-sm font-medium text-foreground">{data.name}</p>
                          <p className="text-xs text-muted-foreground">{data.amount}</p>
                          <p className="text-xs text-muted-foreground">{data.value}% of portfolio</p>
                        </div>
                      )
                    }
                    return null
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex flex-1 flex-col gap-2">
            {portfolioData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-sm"
                    style={{ backgroundColor: COLORS[index] }}
                  />
                  <span className="text-sm text-foreground">{item.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-foreground">{item.amount}</span>
                  <span className="ml-2 text-xs text-muted-foreground">({item.value}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
