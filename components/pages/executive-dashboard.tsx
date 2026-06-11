'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/mock-data'
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Users,
  CheckCircle,
  Phone,
  MessageSquare,
  Bot,
  Mail,
  MapPin,
  ArrowUpRight,
  RefreshCw,
  Loader2,
} from 'lucide-react'
import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Line,
  Area,
  AreaChart,
  BarChart,
} from 'recharts'

const BUCKET_COLORS: Record<string, string> = {
  current: '#10b981',
  '1-30':  '#0ea5e9',
  '31-60': '#f59e0b',
  '61-90': '#f97316',
  '90+':   '#ef4444',
}

const BUCKET_LABELS: Record<string, string> = {
  current: 'Current',
  '1-30':  '1-30',
  '31-60': '31-60',
  '61-90': '61-90',
  '90+':   '90+',
}

interface DashboardStats {
  totalOverdue: number
  totalCases: number
  recoveryRate: number
  digitalRecoveryRate: number
  pendingCases: number
  resolvedThisMonth: number
  bucketWise: Record<string, { cases: number; amount: number }>
  channelPerformance: Record<string, { sent: number; delivered: number; response: number }>
  stateWise: Array<{ state: string; cases: number; amount: number; recovery: number }>
  monthlyTrend: Array<{ month: string; collected: number; target: number }>
  totalCollectedToday: number
  paymentStatusBreakdown: { success: number; failed: number; bounced: number; pending: number }
  ptpConversionRate: string
  updatedAt: string
}

export function ExecutiveDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date())

  const fetchStats = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true)
    try {
      const res = await fetch('/api/dashboard', { cache: 'no-store' })
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()
      setStats(data)
      setLastRefreshed(new Date())
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  // Initial load
  useEffect(() => { fetchStats() }, [fetchStats])

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => fetchStats(), 60_000)
    return () => clearInterval(interval)
  }, [fetchStats])

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-3 text-muted-foreground">Loading dashboard...</span>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex h-96 items-center justify-center text-muted-foreground">
        Failed to load dashboard data.
        <Button variant="link" onClick={() => fetchStats(true)}>Retry</Button>
      </div>
    )
  }

  // Derive chart-ready data from API response
  const bucketData = Object.entries(stats.bucketWise).map(([key, val]) => ({
    name:   BUCKET_LABELS[key] ?? key,
    key,
    cases:  val.cases,
    amount: Math.round(val.amount / 10_000_000), // to Cr
    fill:   BUCKET_COLORS[key] ?? '#94a3b8',
  }))

  const channelData = Object.entries(stats.channelPerformance).map(([key, val]) => ({
    name:      key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    sent:      Math.round(val.sent / 1000),
    delivered: Math.round(val.delivered / 1000),
    response:  Math.round(val.response / 1000),
  }))

  const stateData = stats.stateWise.slice(0, 6)
  const recoveryTrend = stats.monthlyTrend

  const cp = stats.channelPerformance

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Executive Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Real-time portfolio recovery insights · Last updated {lastRefreshed.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => fetchStats(true)} disabled={refreshing}>
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing…' : 'Refresh Data'}
          </Button>
          <select className="h-9 rounded-lg border border-input bg-background px-3 text-sm">
            <option>Last 30 Days</option>
            <option>Last 7 Days</option>
            <option>Last 90 Days</option>
            <option>This Month</option>
            <option>This Quarter</option>
          </select>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Overdue</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {formatCurrency(stats.totalOverdue)}
                </p>
                <div className="mt-2 flex items-center gap-1 text-xs">
                  <TrendingDown className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-600">8.2% down</span>
                  <span className="text-muted-foreground">vs last month</span>
                </div>
              </div>
              <div className="rounded-lg bg-primary/10 p-2.5">
                <IndianRupee className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Recovery Rate</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {stats.recoveryRate}%
                </p>
                <div className="mt-2 flex items-center gap-1 text-xs">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-600">3.5% up</span>
                  <span className="text-muted-foreground">vs last month</span>
                </div>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-2.5">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-sky-500">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Cases</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {stats.totalCases.toLocaleString()}
                </p>
                <div className="mt-2 flex items-center gap-1 text-xs">
                  <span className="text-sky-600">{stats.pendingCases.toLocaleString()}</span>
                  <span className="text-muted-foreground">pending resolution</span>
                </div>
              </div>
              <div className="rounded-lg bg-sky-500/10 p-2.5">
                <Users className="h-5 w-5 text-sky-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Collections</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {formatCurrency(stats.totalCollectedToday || 0)}
                </p>
                <div className="mt-2 flex items-center gap-1 text-xs">
                  <span className="text-amber-600 font-medium">PTP Conv: {stats.ptpConversionRate}%</span>
                  <span className="text-muted-foreground">kept</span>
                </div>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-2.5">
                <Bot className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Bucket-wise Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Bucket-wise Distribution</CardTitle>
              <Badge variant="outline" className="text-xs">Amount in Cr</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bucketData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v) => `₹${v}Cr`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(value: number, name: string) => [
                      name === 'amount' ? `₹${value} Cr` : value.toLocaleString(),
                      name === 'amount' ? 'Amount' : 'Cases'
                    ]}
                  />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                    {bucketData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-4">
              {bucketData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="text-xs text-muted-foreground">
                    {item.name}: {item.cases.toLocaleString()} cases
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recovery Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Recovery Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={recoveryTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => `₹${v}Cr`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="collected" stroke="#10b981" fill="#10b98120" strokeWidth={2} name="Collected" />
                  <Line type="monotone" dataKey="target" stroke="#64748b" strokeDasharray="5 5" strokeWidth={2} dot={false} name="Target" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-muted-foreground">Collected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-slate-400" />
                <span className="text-xs text-muted-foreground">Target</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Channel Performance & State-wise */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Channel Performance */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Channel Performance</CardTitle>
              <Badge variant="outline" className="text-xs">In Thousands</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelData} layout="vertical" barCategoryGap="15%">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => `${v}K`} />
                  <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={80} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => [`${v}K`, '']} />
                  <Bar dataKey="sent" fill="#94a3b8" radius={[0, 4, 4, 0]} name="Sent" />
                  <Bar dataKey="delivered" fill="#0ea5e9" radius={[0, 4, 4, 0]} name="Delivered" />
                  <Bar dataKey="response" fill="#10b981" radius={[0, 4, 4, 0]} name="Response" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex justify-center gap-6">
              <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-slate-400" /><span className="text-xs text-muted-foreground">Sent</span></div>
              <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-sky-500" /><span className="text-xs text-muted-foreground">Delivered</span></div>
              <div className="flex items-center gap-2"><div className="h-3 w-3 rounded-full bg-emerald-500" /><span className="text-xs text-muted-foreground">Response</span></div>
            </div>
          </CardContent>
        </Card>

        {/* State-wise Recovery */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">State-wise Recovery</CardTitle>
              <Button variant="ghost" size="sm" className="text-xs">
                View All
                <ArrowUpRight className="ml-1 h-3 w-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stateData.map((state, index) => (
                <div key={state.state} className="flex items-center gap-3">
                  <span className="w-6 text-xs font-medium text-muted-foreground">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{state.state}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{state.cases.toLocaleString()} cases</span>
                        <Badge
                          variant="outline"
                          className={
                            state.recovery >= 70
                              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                              : state.recovery >= 65
                              ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                              : 'bg-red-500/10 text-red-600 border-red-500/20'
                          }
                        >
                          {state.recovery}%
                        </Badge>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full transition-all ${
                          state.recovery >= 70 ? 'bg-emerald-500' : state.recovery >= 65 ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${state.recovery}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-sky-500/10 p-2.5"><MessageSquare className="h-5 w-5 text-sky-500" /></div>
            <div>
              <p className="text-xs text-muted-foreground">SMS Sent Today</p>
              <p className="text-lg font-semibold text-foreground">
                {cp.sms ? (cp.sms.sent / 10).toLocaleString() : '—'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-emerald-500/10 p-2.5"><MessageSquare className="h-5 w-5 text-emerald-500" /></div>
            <div>
              <p className="text-xs text-muted-foreground">WhatsApp Sent</p>
              <p className="text-lg font-semibold text-foreground">
                {cp.whatsapp ? (cp.whatsapp.sent / 10).toLocaleString() : '—'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-amber-500/10 p-2.5"><Bot className="h-5 w-5 text-amber-500" /></div>
            <div>
              <p className="text-xs text-muted-foreground">AI Calls Made</p>
              <p className="text-lg font-semibold text-foreground">
                {cp.ai_call ? (cp.ai_call.sent / 10).toLocaleString() : '—'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-purple-500/10 p-2.5"><Phone className="h-5 w-5 text-purple-500" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Manual Calls</p>
              <p className="text-lg font-semibold text-foreground">
                {cp.manual_call ? (cp.manual_call.sent / 10).toLocaleString() : '—'}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-orange-500/10 p-2.5"><MapPin className="h-5 w-5 text-orange-500" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Field Visits</p>
              <p className="text-lg font-semibold text-foreground">
                {cp.field_visit ? cp.field_visit.sent.toLocaleString() : '—'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
