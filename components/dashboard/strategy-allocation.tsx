"use client"

import { useState } from "react"
import {
  Bot,
  Phone,
  MapPin,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  Settings2,
  Zap,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"

interface AllocationRule {
  id: string
  channel: string
  icon: React.ElementType
  color: string
  bgColor: string
  allocation: number
  enabled: boolean
  description: string
}

const riskLevels = [
  {
    id: "high",
    label: "High Risk",
    icon: AlertTriangle,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
    accounts: 2847,
    amount: "₹8.4 Cr",
    description: "DPD 90+ / Previous defaults",
  },
  {
    id: "medium",
    label: "Medium Risk",
    icon: AlertCircle,
    color: "text-amber-600",
    bgColor: "bg-amber-500/10",
    accounts: 5234,
    amount: "₹10.2 Cr",
    description: "DPD 30-90 / Payment irregularity",
  },
  {
    id: "low",
    label: "Low Risk",
    icon: CheckCircle,
    color: "text-accent",
    bgColor: "bg-accent/10",
    accounts: 4766,
    amount: "₹6.2 Cr",
    description: "DPD 0-30 / Good payment history",
  },
]

const initialAllocations: Record<string, AllocationRule[]> = {
  high: [
    {
      id: "ai-dialer-high",
      channel: "AI Dialer",
      icon: Bot,
      color: "text-primary",
      bgColor: "bg-primary/10",
      allocation: 20,
      enabled: true,
      description: "Automated voice calls with AI",
    },
    {
      id: "manual-high",
      channel: "Manual Telecalling",
      icon: Phone,
      color: "text-accent",
      bgColor: "bg-accent/10",
      allocation: 30,
      enabled: true,
      description: "Expert agents for negotiations",
    },
    {
      id: "field-high",
      channel: "Field Collection",
      icon: MapPin,
      color: "text-amber-600",
      bgColor: "bg-amber-500/10",
      allocation: 50,
      enabled: true,
      description: "On-ground collection visits",
    },
  ],
  medium: [
    {
      id: "ai-dialer-medium",
      channel: "AI Dialer",
      icon: Bot,
      color: "text-primary",
      bgColor: "bg-primary/10",
      allocation: 45,
      enabled: true,
      description: "Automated voice calls with AI",
    },
    {
      id: "manual-medium",
      channel: "Manual Telecalling",
      icon: Phone,
      color: "text-accent",
      bgColor: "bg-accent/10",
      allocation: 40,
      enabled: true,
      description: "Expert agents for negotiations",
    },
    {
      id: "field-medium",
      channel: "Field Collection",
      icon: MapPin,
      color: "text-amber-600",
      bgColor: "bg-amber-500/10",
      allocation: 15,
      enabled: true,
      description: "On-ground collection visits",
    },
  ],
  low: [
    {
      id: "ai-dialer-low",
      channel: "AI Dialer",
      icon: Bot,
      color: "text-primary",
      bgColor: "bg-primary/10",
      allocation: 70,
      enabled: true,
      description: "Automated voice calls with AI",
    },
    {
      id: "manual-low",
      channel: "Manual Telecalling",
      icon: Phone,
      color: "text-accent",
      bgColor: "bg-accent/10",
      allocation: 25,
      enabled: true,
      description: "Expert agents for negotiations",
    },
    {
      id: "field-low",
      channel: "Field Collection",
      icon: MapPin,
      color: "text-amber-600",
      bgColor: "bg-amber-500/10",
      allocation: 5,
      enabled: false,
      description: "On-ground collection visits",
    },
  ],
}

export function StrategyAllocation() {
  const [allocations, setAllocations] = useState(initialAllocations)
  const [expandedRisk, setExpandedRisk] = useState<string | null>("high")

  const updateAllocation = (riskLevel: string, channelId: string, value: number) => {
    setAllocations((prev) => ({
      ...prev,
      [riskLevel]: prev[riskLevel].map((rule) =>
        rule.id === channelId ? { ...rule, allocation: value } : rule
      ),
    }))
  }

  const toggleChannel = (riskLevel: string, channelId: string) => {
    setAllocations((prev) => ({
      ...prev,
      [riskLevel]: prev[riskLevel].map((rule) =>
        rule.id === channelId ? { ...rule, enabled: !rule.enabled } : rule
      ),
    }))
  }

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-accent/10 p-2">
              <Zap className="h-5 w-5 text-accent" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-foreground">
                Dynamic Strategy Engine
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Configure allocation rules based on borrower risk profiles
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="hidden sm:flex">
            <Settings2 className="mr-2 h-4 w-4" />
            Advanced Settings
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {riskLevels.map((risk) => (
          <div
            key={risk.id}
            className="overflow-hidden rounded-lg border border-border bg-secondary/30"
          >
            {/* Risk Level Header */}
            <button
              onClick={() => setExpandedRisk(expandedRisk === risk.id ? null : risk.id)}
              className="flex w-full items-center justify-between p-4 text-left transition-colors hover:bg-secondary/50"
            >
              <div className="flex items-center gap-4">
                <div className={`rounded-lg p-2 ${risk.bgColor}`}>
                  <risk.icon className={`h-5 w-5 ${risk.color}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{risk.label}</h3>
                    <Badge variant="secondary" className="text-xs">
                      {risk.accounts.toLocaleString()} accounts
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{risk.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden text-right sm:block">
                  <p className="text-lg font-bold text-foreground">{risk.amount}</p>
                  <p className="text-xs text-muted-foreground">Outstanding</p>
                </div>
                <ChevronRight
                  className={`h-5 w-5 text-muted-foreground transition-transform ${
                    expandedRisk === risk.id ? "rotate-90" : ""
                  }`}
                />
              </div>
            </button>

            {/* Allocation Rules */}
            {expandedRisk === risk.id && (
              <div className="border-t border-border bg-card/50 p-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  {allocations[risk.id].map((rule) => (
                    <div
                      key={rule.id}
                      className={`rounded-lg border p-4 transition-all ${
                        rule.enabled
                          ? "border-border bg-card"
                          : "border-border/50 bg-muted/30 opacity-60"
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`rounded-md p-1.5 ${rule.bgColor}`}>
                            <rule.icon className={`h-4 w-4 ${rule.color}`} />
                          </div>
                          <span className="text-sm font-medium text-foreground">{rule.channel}</span>
                        </div>
                        <Switch
                          checked={rule.enabled}
                          onCheckedChange={() => toggleChannel(risk.id, rule.id)}
                        />
                      </div>
                      <p className="mb-3 text-xs text-muted-foreground">{rule.description}</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Allocation</span>
                          <span className="font-semibold text-foreground">{rule.allocation}%</span>
                        </div>
                        <Slider
                          value={[rule.allocation]}
                          onValueChange={([value]) => updateAllocation(risk.id, rule.id, value)}
                          max={100}
                          step={5}
                          disabled={!rule.enabled}
                          className="w-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-md bg-muted/50 px-4 py-2">
                  <span className="text-sm text-muted-foreground">Total Allocation</span>
                  <span
                    className={`font-semibold ${
                      allocations[risk.id]
                        .filter((r) => r.enabled)
                        .reduce((sum, r) => sum + r.allocation, 0) === 100
                        ? "text-accent"
                        : "text-destructive"
                    }`}
                  >
                    {allocations[risk.id]
                      .filter((r) => r.enabled)
                      .reduce((sum, r) => sum + r.allocation, 0)}
                    %
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
