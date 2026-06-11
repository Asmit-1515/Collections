'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatCurrency, getBucketColor, getRiskColor } from '@/lib/mock-data'
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Phone,
  MessageSquare,
  Mail,
  MapPin,
  Calendar,
  Clock,
  IndianRupee,
  User,
  Briefcase,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  History,
  Send,
  Bot,
  ChevronRight,
  Building,
  CreditCard,
  ExternalLink,
} from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

const bucketFilters = ['All Buckets', 'Current', '1-30', '31-60', '61-90', '90+']
const statusFilters = ['All Status', 'Open', 'In Progress', 'Resolved', 'Escalated', 'Legal']
const riskFilters = ['All Risk', 'Low', 'Medium', 'High', 'Critical']

export function CaseManagement() {
  const [cases, setCases] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [bucketFilter, setBucketFilter] = useState('All Buckets')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [riskFilter, setRiskFilter] = useState('All Risk')
  const [selectedCase, setSelectedCase] = useState<any | null>(null)
  const [activeTab, setActiveTab] = useState('details')
  const [totalCount, setTotalCount] = useState(0)
  const [payments, setPayments] = useState<any[]>([])

  const fetchCases = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.set('search', searchQuery)
      if (bucketFilter !== 'All Buckets') params.set('bucket', bucketFilter.toLowerCase())
      if (statusFilter !== 'All Status') params.set('status', statusFilter.toLowerCase().replace(' ', '_'))
      if (riskFilter  !== 'All Risk')    params.set('risk',   riskFilter.toLowerCase())
      const res  = await fetch(`/api/cases?${params}&limit=100`, { cache: 'no-store' })
      const json = await res.json()
      const rows = (json.data || []).map((c: any) => ({
        ...c,
        // camelCase mapping from snake_case DB columns
        prNumber:          c.pr_number,
        customerId:        c.customer_id,
        customerName:      c.customer_name,
        alternateMobile:   c.alternate_mobile,
        emiAmount:         parseFloat(c.emi_amount),
        outstandingAmount: parseFloat(c.outstanding_amount),
        remainingDues:     parseFloat(c.remaining_dues),
        lastPaymentDate:   c.last_payment_date ? new Date(c.last_payment_date) : new Date(),
        disbursalDate:     c.disbursal_date    ? new Date(c.disbursal_date)    : new Date(),
        productType:       c.product_type,
        loanStatus:        c.loan_status,
        riskCategory:      c.risk_category,
        bounceReason:      c.bounce_reason,
        assignedTo:        c.assigned_to,
        strategyId:        c.strategy_id,
        communicationHistory: [],
      }))
      setCases(rows)
      setTotalCount(json.total || rows.length)
    } catch (e) {
      console.error('Cases fetch error:', e)
    } finally {
      setLoading(false)
    }
  }, [searchQuery, bucketFilter, statusFilter, riskFilter])

  useEffect(() => { fetchCases() }, [fetchCases])

  useEffect(() => {
    if (selectedCase && activeTab === 'payment') {
      fetch(`/api/payments?case_id=${selectedCase.id}`)
        .then(res => res.json())
        .then(data => setPayments(data))
        .catch(err => console.error(err))
    }
  }, [selectedCase, activeTab])

  const filteredCases = cases

  const bucketStats = {
    current: cases.filter((c) => c.bucket === 'current').length,
    '1-30':  cases.filter((c) => c.bucket === '1-30').length,
    '31-60': cases.filter((c) => c.bucket === '31-60').length,
    '61-90': cases.filter((c) => c.bucket === '61-90').length,
    '90+':   cases.filter((c) => c.bucket === '90+').length,
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <Clock className="h-3.5 w-3.5" />
      case 'in_progress':
        return <RefreshCw className="h-3.5 w-3.5" />
      case 'resolved':
        return <CheckCircle className="h-3.5 w-3.5" />
      case 'escalated':
        return <AlertTriangle className="h-3.5 w-3.5" />
      case 'legal':
        return <FileText className="h-3.5 w-3.5" />
      default:
        return <XCircle className="h-3.5 w-3.5" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-sky-500/10 text-sky-600 border-sky-500/20'
      case 'in_progress':
        return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
      case 'resolved':
        return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
      case 'escalated':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/20'
      case 'legal':
        return 'bg-red-500/10 text-red-600 border-red-500/20'
      default:
        return 'bg-slate-500/10 text-slate-600 border-slate-500/20'
    }
  }

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'sms':
        return <MessageSquare className="h-4 w-4 text-sky-500" />
      case 'whatsapp':
        return <MessageSquare className="h-4 w-4 text-emerald-500" />
      case 'email':
        return <Mail className="h-4 w-4 text-purple-500" />
      case 'ai_call':
        return <Bot className="h-4 w-4 text-amber-500" />
      case 'manual_call':
        return <Phone className="h-4 w-4 text-blue-500" />
      case 'field_visit':
        return <MapPin className="h-4 w-4 text-orange-500" />
      default:
        return <Send className="h-4 w-4" />
    }
  }



  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Case Management</h1>
          <p className="text-sm text-muted-foreground">
            View and manage collection cases across all buckets
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Sync from Mifin
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Bucket Quick Stats */}
      <div className="grid gap-3 sm:grid-cols-5">
        {Object.entries(bucketStats).map(([bucket, count]) => (
          <Card
            key={bucket}
            className={`cursor-pointer transition-all hover:shadow-md ${
              bucketFilter.toLowerCase() === bucket ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() =>
              setBucketFilter(
                bucket === 'current' ? 'Current' : bucket === bucketFilter.toLowerCase() ? 'All Buckets' : bucket
              )
            }
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {bucket === 'current' ? 'Current' : `${bucket} DPD`}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{count}</p>
                </div>
                <Badge variant="outline" className={getBucketColor(bucket as any)}>
                  {bucket}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, PR number, or mobile..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={bucketFilter} onValueChange={setBucketFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Bucket" />
                </SelectTrigger>
                <SelectContent>
                  {bucketFilters.map((bucket) => (
                    <SelectItem key={bucket} value={bucket}>
                      {bucket}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {statusFilters.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Risk" />
                </SelectTrigger>
                <SelectContent>
                  {riskFilters.map((risk) => (
                    <SelectItem key={risk} value={risk}>
                      {risk}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cases Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Cases ({filteredCases.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    PR Number
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    DPD / Bucket
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Outstanding
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Risk
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCases.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{c.customerName}</p>
                          <p className="text-xs text-muted-foreground">{c.mobile}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-sm text-foreground">{c.prNumber}</p>
                      <p className="text-xs text-muted-foreground">{c.productType}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-foreground">{c.dpd}</span>
                        <Badge variant="outline" className={getBucketColor(c.bucket)}>
                          {c.bucket}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">
                        {formatCurrency(c.outstandingAmount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        EMI: {formatCurrency(c.emiAmount)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={getRiskColor(c.riskCategory)}>
                        {c.riskCategory.charAt(0).toUpperCase() + c.riskCategory.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className={getStatusColor(c.status)}>
                        <span className="flex items-center gap-1.5">
                          {getStatusIcon(c.status)}
                          {c.status.replace('_', ' ').charAt(0).toUpperCase() +
                            c.status.replace('_', ' ').slice(1)}
                        </span>
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedCase(c)}
                          className="text-primary"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Quick View
                        </Button>
                        <Link href={`/cases/${c.id}`}>
                          <Button variant="outline" size="sm" className="gap-1">
                            <ExternalLink className="h-4 w-4" />
                            Full Details
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Case Details Dialog */}
      <Dialog open={!!selectedCase} onOpenChange={() => setSelectedCase(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="px-6 py-4 border-b border-border">
            <DialogTitle className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg">{selectedCase?.customerName}</span>
                <p className="text-sm font-normal text-muted-foreground">
                  {selectedCase?.prNumber}
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedCase && (
            <div className="flex flex-col h-full">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
                <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent px-6">
                  <TabsTrigger value="details" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">
                    Details
                  </TabsTrigger>
                  <TabsTrigger value="communication" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">
                    Communication History
                  </TabsTrigger>
                  <TabsTrigger value="payment" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">
                    Payment History
                  </TabsTrigger>
                  <TabsTrigger value="actions" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">
                    Quick Actions
                  </TabsTrigger>
                </TabsList>

                <ScrollArea className="h-[60vh]">
                  <TabsContent value="details" className="p-6 mt-0">
                    <div className="grid gap-6 md:grid-cols-2">
                      {/* Customer Information */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Customer Information
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Customer ID</span>
                            <span className="text-sm font-medium">{selectedCase.customerId}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Mobile</span>
                            <span className="text-sm font-medium">{selectedCase.mobile}</span>
                          </div>
                          {selectedCase.alternateMobile && (
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Alt. Mobile</span>
                              <span className="text-sm font-medium">{selectedCase.alternateMobile}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Email</span>
                            <span className="text-sm font-medium">{selectedCase.email}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Location</span>
                            <span className="text-sm font-medium">
                              {selectedCase.city}, {selectedCase.state}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Pincode</span>
                            <span className="text-sm font-medium">{selectedCase.pincode}</span>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Loan Information */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <CreditCard className="h-4 w-4" />
                            Loan Information
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Product Type</span>
                            <span className="text-sm font-medium">{selectedCase.productType}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Outstanding</span>
                            <span className="text-sm font-bold text-foreground">
                              {formatCurrency(selectedCase.outstandingAmount)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">EMI Amount</span>
                            <span className="text-sm font-medium">
                              {formatCurrency(selectedCase.emiAmount)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Remaining Dues</span>
                            <span className="text-sm font-medium">
                              {formatCurrency(selectedCase.remainingDues)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Disbursal Date</span>
                            <span className="text-sm font-medium">
                              {format(selectedCase.disbursalDate, 'dd MMM yyyy')}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Last Payment</span>
                            <span className="text-sm font-medium">
                              {format(selectedCase.lastPaymentDate, 'dd MMM yyyy')}
                            </span>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Delinquency Details */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4" />
                            Delinquency Details
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">DPD</span>
                            <span className="text-2xl font-bold text-foreground">{selectedCase.dpd}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Bucket</span>
                            <Badge variant="outline" className={getBucketColor(selectedCase.bucket)}>
                              {selectedCase.bucket}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Risk Category</span>
                            <Badge variant="outline" className={getRiskColor(selectedCase.riskCategory)}>
                              {selectedCase.riskCategory.charAt(0).toUpperCase() + selectedCase.riskCategory.slice(1)}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Status</span>
                            <Badge variant="outline" className={getStatusColor(selectedCase.status)}>
                              {selectedCase.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          {selectedCase.bounceReason && (
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Bounce Reason</span>
                              <span className="text-sm font-medium text-red-500">
                                {selectedCase.bounceReason}
                              </span>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Branch Details */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <Building className="h-4 w-4" />
                            Branch Details
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Branch</span>
                            <span className="text-sm font-medium">{selectedCase.branch}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Zone</span>
                            <span className="text-sm font-medium">{selectedCase.zone}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">Loan Status</span>
                            <span className="text-sm font-medium">{selectedCase.loanStatus}</span>
                          </div>
                          {selectedCase.assignedTo && (
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Assigned To</span>
                              <span className="text-sm font-medium">{selectedCase.assignedTo}</span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="communication" className="p-6 mt-0">
                    <div className="space-y-4">
                      {selectedCase.communicationHistory.length > 0 ? (
                        selectedCase.communicationHistory.map((comm) => (
                          <Card key={comm.id}>
                            <CardContent className="flex items-start gap-4 p-4">
                              <div className="rounded-lg bg-muted p-2">
                                {getChannelIcon(comm.channel)}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium text-foreground capitalize">
                                    {comm.channel.replace('_', ' ')}
                                  </p>
                                  <Badge
                                    variant="outline"
                                    className={
                                      comm.status === 'delivered' || comm.status === 'read'
                                        ? 'bg-emerald-500/10 text-emerald-600'
                                        : comm.status === 'sent'
                                        ? 'bg-sky-500/10 text-sky-600'
                                        : 'bg-red-500/10 text-red-600'
                                    }
                                  >
                                    {comm.status}
                                  </Badge>
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground">{comm.message}</p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                  {format(comm.timestamp, 'dd MMM yyyy HH:mm')}
                                </p>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <History className="h-12 w-12 text-muted-foreground/50" />
                          <p className="mt-4 text-sm text-muted-foreground">
                            No communication history yet
                          </p>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="payment" className="p-6 mt-0">
                    <div className="space-y-4">
                      {payments.length > 0 ? (
                        payments.map((payment) => (
                          <Card key={payment.id}>
                            <CardContent className="flex items-start gap-4 p-4">
                              <div className="rounded-lg bg-muted p-2">
                                <IndianRupee className="h-4 w-4 text-emerald-500" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <p className="font-medium text-foreground">
                                    {formatCurrency(payment.amount)} via {payment.payment_mode.toUpperCase()}
                                  </p>
                                  <Badge
                                    variant="outline"
                                    className={
                                      payment.status === 'success'
                                        ? 'bg-emerald-500/10 text-emerald-600'
                                        : payment.status === 'pending'
                                        ? 'bg-amber-500/10 text-amber-600'
                                        : 'bg-red-500/10 text-red-600'
                                    }
                                  >
                                    {payment.status}
                                  </Badge>
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground">
                                  Ref: {payment.transaction_ref} | Recorded by: {payment.recorded_by_name}
                                </p>
                                {payment.remarks && (
                                  <p className="mt-1 text-sm text-muted-foreground italic">"{payment.remarks}"</p>
                                )}
                                <p className="mt-2 text-xs text-muted-foreground">
                                  {format(new Date(payment.payment_date), 'dd MMM yyyy HH:mm')}
                                </p>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <IndianRupee className="h-12 w-12 text-muted-foreground/50" />
                          <p className="mt-4 text-sm text-muted-foreground">
                            No payment history found
                          </p>
                        </div>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="actions" className="p-6 mt-0">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <Button variant="outline" className="h-auto flex-col gap-2 p-4 border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-600">
                        <IndianRupee className="h-6 w-6" />
                        <span>Record Payment</span>
                      </Button>
                      <Button variant="outline" className="h-auto flex-col gap-2 p-4 border-amber-500/50 hover:bg-amber-500/10 text-amber-600">
                        <Phone className="h-6 w-6" />
                        <span>Record PTP</span>
                      </Button>
                      <Button variant="outline" className="h-auto flex-col gap-2 p-4">
                        <MessageSquare className="h-6 w-6 text-sky-500" />
                        <span>Send SMS</span>
                      </Button>
                      <Button variant="outline" className="h-auto flex-col gap-2 p-4">
                        <MessageSquare className="h-6 w-6 text-emerald-500" />
                        <span>Send WhatsApp</span>
                      </Button>
                      <Button variant="outline" className="h-auto flex-col gap-2 p-4">
                        <Bot className="h-6 w-6 text-amber-500" />
                        <span>Trigger AI Call</span>
                      </Button>
                      <Button variant="outline" className="h-auto flex-col gap-2 p-4">
                        <MapPin className="h-6 w-6 text-orange-500" />
                        <span>Schedule Field Visit</span>
                      </Button>
                    </div>
                  </TabsContent>
                </ScrollArea>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
