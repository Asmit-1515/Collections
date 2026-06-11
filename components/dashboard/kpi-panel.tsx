import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Users,
  Clock,
  Percent,
  ArrowUpRight,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const kpiData = [
  {
    title: "Total Outstanding",
    value: "₹24.8 Cr",
    change: "+12.3%",
    trend: "up",
    icon: DollarSign,
    description: "Active portfolio value",
  },
  {
    title: "Recovery Rate",
    value: "68.4%",
    change: "+5.2%",
    trend: "up",
    icon: Target,
    description: "vs 63.2% last month",
  },
  {
    title: "Active Accounts",
    value: "12,847",
    change: "-2.1%",
    trend: "down",
    icon: Users,
    description: "Accounts under collection",
  },
  {
    title: "Avg Resolution Time",
    value: "18 days",
    change: "-3 days",
    trend: "up",
    icon: Clock,
    description: "Faster than benchmark",
  },
  {
    title: "Promise-to-Pay",
    value: "₹4.2 Cr",
    change: "+18.7%",
    trend: "up",
    icon: Percent,
    description: "Committed this month",
  },
  {
    title: "Collection Efficiency",
    value: "94.2%",
    change: "+2.8%",
    trend: "up",
    icon: ArrowUpRight,
    description: "Agent performance index",
  },
]

export function KPIPanel() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {kpiData.map((kpi) => (
        <Card key={kpi.title} className="border-border bg-card transition-shadow hover:shadow-md">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="rounded-lg bg-primary/10 p-2">
                <kpi.icon className="h-4 w-4 text-primary" />
              </div>
              <div
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  kpi.trend === "up"
                    ? "bg-accent/10 text-accent"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {kpi.trend === "up" ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {kpi.change}
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl font-bold tracking-tight text-foreground">{kpi.value}</p>
              <p className="text-sm font-medium text-foreground/80">{kpi.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{kpi.description}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
