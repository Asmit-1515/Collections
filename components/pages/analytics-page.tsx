'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency } from '@/lib/mock-data'
import {
  Calendar,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Target,
  Zap,
  Clock,
  CheckCircle,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ComposedChart,
  Line,
  Area,
  Legend,
  Treemap,
} from 'recharts'

const strategyEffectiveness = [
  { strategy: 'Soft Collection', success: 72, target: 70 },
  { strategy: 'Medium Pressure', success: 58, target: 55 },
  { strategy: 'Aggressive', success: 45, target: 40 },
  { strategy: 'Legal Action', success: 32, target: 30 },
]

const hourlyDistribution = [
  { hour: '9AM', calls: 850, responses: 320 },
  { hour: '10AM', calls: 1250, responses: 520 },
  { hour: '11AM', calls: 1450, responses: 680 },
  { hour: '12PM', calls: 980, responses: 380 },
  { hour: '1PM', calls: 650, responses: 240 },
  { hour: '2PM', calls: 1380, responses: 620 },
  { hour: '3PM', calls: 1520, responses: 720 },
  { hour: '4PM', calls: 1280, responses: 580 },
  { hour: '5PM', calls: 1150, responses: 480 },
  { hour: '6PM', calls: 980, responses: 420 },
]

const radarData = [
  { metric: 'Contact Rate', value: 84, fullMark: 100 },
  { metric: 'Response Rate', value: 72, fullMark: 100 },
  { metric: 'PTP Rate', value: 66, fullMark: 100 },
  { metric: 'Resolution', value: 68, fullMark: 100 },
  { metric: 'Digital %', value: 42, fullMark: 100 },
  { metric: 'SLA Met', value: 88, fullMark: 100 },
]

const productWiseData = [
  { name: 'Personal Loan', value: 35, amount: 1680000000 },
  { name: 'Business Loan', value: 28, amount: 1350000000 },
  { name: 'Home Loan', value: 18, amount: 870000000 },
  { name: 'Auto Loan', value: 12, amount: 580000000 },
  { name: 'Credit Card', value: 7, amount: 340000000 },
]

const bounceReasonData = [
  { reason: 'Insufficient Funds', count: 12500, percentage: 45 },
  { reason: 'Account Closed', count: 5800, percentage: 21 },
  { reason: 'Payment Stopped', count: 4200, percentage: 15 },
  { reason: 'Technical Error', count: 3100, percentage: 11 },
  { reason: 'Others', count: 2200, percentage: 8 },
]

const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#64748b']

export function AnalyticsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Advanced analytics and performance insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select defaultValue="this_month">
            <SelectTrigger className="w-40">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this_week">This Week</SelectItem>
              <SelectItem value="this_month">This Month</SelectItem>
              <SelectItem value="this_quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Performance Radar & Strategy Effectiveness */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Performance Radar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar
                    name="Performance"
                    dataKey="value"
                    stroke="#0ea5e9"
                    fill="#0ea5e9"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Strategy Effectiveness</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {strategyEffectiveness.map((item) => (
                <div key={item.strategy}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">{item.strategy}</span>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={
                          item.success >= item.target
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                        }
                      >
                        {item.success >= item.target ? (
                          <TrendingUp className="mr-1 h-3 w-3" />
                        ) : (
                          <TrendingDown className="mr-1 h-3 w-3" />
                        )}
                        {item.success}%
                      </Badge>
                      <span className="text-xs text-muted-foreground">Target: {item.target}%</span>
                    </div>
                  </div>
                  <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="absolute h-full bg-slate-300"
                      style={{ width: `${item.target}%` }}
                    />
                    <div
                      className={`absolute h-full rounded-full ${
                        item.success >= item.target ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${item.success}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hourly Distribution */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Hourly Call Distribution</CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-sky-500" />
                <span className="text-xs text-muted-foreground">Calls Made</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-xs text-muted-foreground">Responses</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={hourlyDistribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="calls" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Calls" />
                <Line type="monotone" dataKey="responses" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981' }} name="Responses" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Product Distribution & Bounce Analysis */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Product-wise Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={productWiseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {productWiseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number, name: string, props: any) => [
                      `${value}% (${formatCurrency(props.payload.amount)})`,
                      props.payload.name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {productWiseData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Bounce Reason Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {bounceReasonData.map((item, index) => (
                <div key={item.reason}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium">{item.reason}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{item.count.toLocaleString()}</span>
                      <Badge variant="outline" className="text-xs">
                        {item.percentage}%
                      </Badge>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: COLORS[index],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Insights */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-emerald-500/10 p-3">
                <Target className="h-6 w-6 text-emerald-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Target Achievement</p>
                <p className="text-2xl font-bold text-foreground">101.4%</p>
                <p className="text-xs text-emerald-600">Above target</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-sky-500/10 p-3">
                <Zap className="h-6 w-6 text-sky-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Automation Rate</p>
                <p className="text-2xl font-bold text-foreground">42.3%</p>
                <p className="text-xs text-sky-600">Digital channels</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-amber-500/10 p-3">
                <Clock className="h-6 w-6 text-amber-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Resolution Time</p>
                <p className="text-2xl font-bold text-foreground">18 days</p>
                <p className="text-xs text-emerald-600">-2 days vs last month</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-purple-500/10 p-3">
                <CheckCircle className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">First Contact Resolution</p>
                <p className="text-2xl font-bold text-foreground">24.8%</p>
                <p className="text-xs text-emerald-600">+3.2% improvement</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
