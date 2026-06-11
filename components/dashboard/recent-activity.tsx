import {
  CheckCircle2,
  Phone,
  Bot,
  MapPin,
  Clock,
  IndianRupee,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const activities = [
  {
    id: 1,
    type: "payment",
    icon: IndianRupee,
    title: "Payment Received",
    description: "Account #4829 - Ramesh Kumar",
    amount: "₹24,500",
    time: "2 min ago",
    status: "success",
  },
  {
    id: 2,
    type: "call",
    icon: Bot,
    title: "AI Dialer Call Completed",
    description: "Account #7391 - Priya Sharma",
    result: "PTP Secured",
    time: "8 min ago",
    status: "success",
  },
  {
    id: 3,
    type: "manual",
    icon: Phone,
    title: "Manual Call - Follow Up",
    description: "Account #5624 - Amit Patel",
    result: "Callback Scheduled",
    time: "15 min ago",
    status: "pending",
  },
  {
    id: 4,
    type: "field",
    icon: MapPin,
    title: "Field Visit Completed",
    description: "Account #8472 - Suresh Reddy",
    result: "Partial Payment",
    time: "32 min ago",
    status: "success",
  },
  {
    id: 5,
    type: "escalation",
    icon: Clock,
    title: "Escalation Triggered",
    description: "Account #3918 - Vijay Singh",
    result: "Moved to Legal",
    time: "45 min ago",
    status: "warning",
  },
  {
    id: 6,
    type: "payment",
    icon: CheckCircle2,
    title: "Account Resolved",
    description: "Account #2847 - Neha Gupta",
    amount: "₹1,85,000",
    time: "1 hour ago",
    status: "success",
  },
]

const statusStyles = {
  success: "bg-accent/10 text-accent",
  pending: "bg-amber-500/10 text-amber-600",
  warning: "bg-destructive/10 text-destructive",
}

export function RecentActivity() {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-semibold text-foreground">
            Recent Activity
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Live collection updates
          </p>
        </div>
        <Badge variant="outline" className="text-xs">
          <span className="mr-1.5 h-2 w-2 animate-pulse rounded-full bg-accent" />
          Live
        </Badge>
      </CardHeader>
      <CardContent className="max-h-80 overflow-y-auto">
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-secondary/50"
            >
              <div
                className={`rounded-lg p-2 ${
                  activity.status === "success"
                    ? "bg-accent/10"
                    : activity.status === "warning"
                    ? "bg-destructive/10"
                    : "bg-amber-500/10"
                }`}
              >
                <activity.icon
                  className={`h-4 w-4 ${
                    activity.status === "success"
                      ? "text-accent"
                      : activity.status === "warning"
                      ? "text-destructive"
                      : "text-amber-600"
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{activity.title}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{activity.time}</span>
                </div>
                <p className="truncate text-xs text-muted-foreground">{activity.description}</p>
                {activity.amount && (
                  <Badge variant="secondary" className="mt-1 text-xs font-semibold">
                    {activity.amount}
                  </Badge>
                )}
                {activity.result && (
                  <Badge className={`mt-1 text-xs ${statusStyles[activity.status]}`}>
                    {activity.result}
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
