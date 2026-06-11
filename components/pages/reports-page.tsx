'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency } from '@/lib/mock-data'
import {
  Download,
  FileText,
  BarChart3,
  PieChart,
  TrendingUp,
  Calendar,
  Filter,
  RefreshCw,
  IndianRupee,
  Users,
  Phone,
  MessageSquare,
  Mail,
  Bot,
  MapPin,
  Printer,
  Share2,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
  Legend,
  Funnel,
  FunnelChart,
  LabelList,
} from 'recharts'

const reportCategories = [
  { id: 'recovery', name: 'Recovery MIS', icon: IndianRupee, count: 5 },
  { id: 'bucket', name: 'Bucket-wise MIS', icon: BarChart3, count: 4 },
  { id: 'digital', name: 'Digital Recovery', icon: Bot, count: 3 },
  { id: 'payment', name: 'Payment MIS', icon: IndianRupee, count: 5 },
  { id: 'strategy', name: 'Strategy Reports', icon: TrendingUp, count: 2 },
  { id: 'communication', name: 'Communication', icon: MessageSquare, count: 4 },
  { id: 'bounce', name: 'Bounce Analysis', icon: FileText, count: 2 },
]

const bucketTrendData = [
  { month: 'Aug', current: 8000, dpd30: 14000, dpd60: 11000, dpd90: 6000, npa: 3500 },
  { month: 'Sep', current: 8200, dpd30: 14500, dpd60: 11500, dpd90: 6200, npa: 3600 },
  { month: 'Oct', current: 8100, dpd30: 14800, dpd60: 11800, dpd90: 6300, npa: 3550 },
  { month: 'Nov', current: 8400, dpd30: 15000, dpd60: 12000, dpd90: 6500, npa: 3678 },
  { month: 'Dec', current: 8300, dpd30: 14900, dpd60: 11900, dpd90: 6400, npa: 3650 },
  { month: 'Jan', current: 8500, dpd30: 15000, dpd60: 12000, dpd90: 6500, npa: 3678 },
]

const funnelData = [
  { name: 'Total Cases', value: 45678, fill: '#64748b' },
  { name: 'Contacted', value: 38500, fill: '#0ea5e9' },
  { name: 'Responded', value: 28000, fill: '#8b5cf6' },
  { name: 'PTP Given', value: 18500, fill: '#f59e0b' },
  { name: 'Resolved', value: 12456, fill: '#10b981' },
]

const channelConversionData = [
  { channel: 'SMS', sent: 125000, responded: 15000, converted: 8500 },
  { channel: 'WhatsApp', sent: 85000, responded: 28000, converted: 18500 },
  { channel: 'AI Call', sent: 45000, responded: 18500, converted: 12000 },
  { channel: 'Manual Call', sent: 25000, responded: 12000, converted: 9500 },
  { channel: 'Email', sent: 65000, responded: 8500, converted: 4200 },
  { channel: 'Field', sent: 5000, responded: 3200, converted: 2800 },
]

const agentPerformanceData = [
  { name: 'Amit Patel', calls: 450, resolved: 125, collection: 1850000, efficiency: 92 },
  { name: 'Priya Singh', calls: 380, resolved: 98, collection: 1520000, efficiency: 88 },
  { name: 'Rahul Sharma', calls: 420, resolved: 115, collection: 1720000, efficiency: 90 },
  { name: 'Sneha Reddy', calls: 350, resolved: 85, collection: 1380000, efficiency: 85 },
  { name: 'Vikram Kumar', calls: 400, resolved: 108, collection: 1650000, efficiency: 89 },
]

const COLORS = ['#64748b', '#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444']

export function ReportsPage() {
  const [selectedCategory, setSelectedCategory] = useState('recovery')
  const [dateRange, setDateRange] = useState('this_month')
  const [trendData, setTrendData] = useState<any[]>([])

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard', { cache: 'no-store' })
      const data = await res.json()
      if (data.charts && data.charts.trend) {
        setTrendData(data.charts.trend)
      }
    } catch (e) {
      console.error(e)
    }
  }, [])

  useEffect(() => { fetchStats() }, [fetchStats])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Comprehensive collection analytics and MIS reports
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this_week">This Week</SelectItem>
              <SelectItem value="this_month">This Month</SelectItem>
              <SelectItem value="last_month">Last Month</SelectItem>
              <SelectItem value="this_quarter">This Quarter</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Report Categories */}
      <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {reportCategories.map((category) => (
          <Card
            key={category.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedCategory === category.id ? 'border-primary bg-primary/5' : ''
            }`}
            onClick={() => setSelectedCategory(category.id)}
          >
            <CardContent className="flex flex-col items-center p-4 text-center">
              <div
                className={`rounded-lg p-2.5 ${
                  selectedCategory === category.id ? 'bg-primary text-primary-foreground' : 'bg-muted'
                }`}
              >
                <category.icon className="h-5 w-5" />
              </div>
              <p className="mt-2 text-xs font-medium">{category.name}</p>
              <Badge variant="secondary" className="mt-1 text-xs">
                {category.count} reports
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reports Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="detailed">Detailed Reports</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="funnel">Funnel Analysis</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Collection</p>
                    <p className="mt-1 text-2xl font-bold">₹355 Cr</p>
                    <p className="mt-1 text-xs text-emerald-600">+8.5% vs target</p>
                  </div>
                  <div className="rounded-lg bg-emerald-500/10 p-2.5">
                    <IndianRupee className="h-5 w-5 text-emerald-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Digital Collection</p>
                    <p className="mt-1 text-2xl font-bold">₹150 Cr</p>
                    <p className="mt-1 text-xs text-sky-600">42.3% of total</p>
                  </div>
                  <div className="rounded-lg bg-sky-500/10 p-2.5">
                    <Bot className="h-5 w-5 text-sky-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Resolution Rate</p>
                    <p className="mt-1 text-2xl font-bold">68.5%</p>
                    <p className="mt-1 text-xs text-emerald-600">+3.2% vs last month</p>
                  </div>
                  <div className="rounded-lg bg-purple-500/10 p-2.5">
                    <TrendingUp className="h-5 w-5 text-purple-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Cases Resolved</p>
                    <p className="mt-1 text-2xl font-bold">12,456</p>
                    <p className="mt-1 text-xs text-muted-foreground">this month</p>
                  </div>
                  <div className="rounded-lg bg-amber-500/10 p-2.5">
                    <Users className="h-5 w-5 text-amber-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Channel Performance */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Channel Conversion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={channelConversionData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                      <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="channel"
                        axisLine={false}
                        tickLine={false}
                        width={70}
                        tick={{ fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="sent" fill="#94a3b8" name="Sent" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="responded" fill="#0ea5e9" name="Responded" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="converted" fill="#10b981" name="Converted" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex justify-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-slate-400" />
                    <span className="text-xs text-muted-foreground">Sent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-sky-500" />
                    <span className="text-xs text-muted-foreground">Responded</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-emerald-500" />
                    <span className="text-xs text-muted-foreground">Converted</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bucket Trend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Bucket-wise Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={bucketTrendData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Area type="monotone" dataKey="current" stackId="1" stroke="#10b981" fill="#10b98130" name="Current" />
                      <Area type="monotone" dataKey="dpd30" stackId="1" stroke="#0ea5e9" fill="#0ea5e930" name="1-30 DPD" />
                      <Area type="monotone" dataKey="dpd60" stackId="1" stroke="#f59e0b" fill="#f59e0b30" name="31-60 DPD" />
                      <Area type="monotone" dataKey="dpd90" stackId="1" stroke="#f97316" fill="#f9731630" name="61-90 DPD" />
                      <Area type="monotone" dataKey="npa" stackId="1" stroke="#ef4444" fill="#ef444430" name="90+ DPD" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-6">
          {/* Agent Performance Table */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Telecaller Performance</CardTitle>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Agent Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Calls
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Cases Resolved
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Collection
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Efficiency
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {agentPerformanceData.map((agent, index) => (
                      <tr key={agent.name} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                              <span className="text-xs font-semibold">{index + 1}</span>
                            </div>
                            <span className="font-medium text-foreground">{agent.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-foreground">{agent.calls}</td>
                        <td className="px-4 py-3 text-foreground">{agent.resolved}</td>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {formatCurrency(agent.collection)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                              <div
                                className={`h-full rounded-full ${
                                  agent.efficiency >= 90
                                    ? 'bg-emerald-500'
                                    : agent.efficiency >= 85
                                    ? 'bg-amber-500'
                                    : 'bg-red-500'
                                }`}
                                style={{ width: `${agent.efficiency}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{agent.efficiency}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Collection Trend (6 Months)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value}Cr`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="collected"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ fill: '#10b981', strokeWidth: 2 }}
                      name="Collected"
                    />
                    <Line
                      type="monotone"
                      dataKey="target"
                      stroke="#64748b"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: '#64748b' }}
                      name="Target"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Collection Funnel</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {funnelData.map((item, index) => (
                    <div key={item.name}>
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-sm font-medium">{item.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {item.value.toLocaleString()}
                          {index > 0 && (
                            <span className="ml-2 text-xs">
                              ({((item.value / funnelData[0].value) * 100).toFixed(1)}%)
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="h-8 w-full overflow-hidden rounded bg-muted">
                        <div
                          className="h-full rounded transition-all"
                          style={{
                            width: `${(item.value / funnelData[0].value) * 100}%`,
                            backgroundColor: item.fill,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">Conversion Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border border-border p-4 text-center">
                    <p className="text-3xl font-bold text-foreground">84.3%</p>
                    <p className="mt-1 text-sm text-muted-foreground">Contact Rate</p>
                  </div>
                  <div className="rounded-lg border border-border p-4 text-center">
                    <p className="text-3xl font-bold text-foreground">72.7%</p>
                    <p className="mt-1 text-sm text-muted-foreground">Response Rate</p>
                  </div>
                  <div className="rounded-lg border border-border p-4 text-center">
                    <p className="text-3xl font-bold text-foreground">66.1%</p>
                    <p className="mt-1 text-sm text-muted-foreground">PTP Rate</p>
                  </div>
                  <div className="rounded-lg border border-border p-4 text-center">
                    <p className="text-3xl font-bold text-foreground">67.3%</p>
                    <p className="mt-1 text-sm text-muted-foreground">PTP to Resolution</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
